"""Small interpreter for the NyetScroll subset of compiled workflow actions."""
import datetime as dt
from pathlib import Path
import plistlib
import re
import subprocess
import unittest
from urllib.parse import parse_qs,urlparse

root = Path(__file__).resolve().parents[1]
now = dt.datetime(2026,3,29,0,59,59,tzinfo=dt.timezone.utc)

def load(name):
    path = root/'shortcuts'/f'NyetScroll {name}_unsigned.shortcut'
    actions = plistlib.loads(path.read_bytes())['WFWorkflowActions']
    seen, stack = set(), []
    for action in actions:
        p = action.get('WFWorkflowActionParameters', {})
        if 'UUID' in p:
            assert p['UUID'] not in seen
            seen.add(p['UUID'])
        if 'GroupingIdentifier' in p:
            group = p['GroupingIdentifier']
            if p['WFControlFlowMode'] == 0:
                assert group not in stack
                stack.append(group)
            else:
                assert stack.pop() == group
    assert not stack
    return actions

def run(name, files, at, text=None, *, save_ok=True, save_seconds=0):
    values, outputs = {}, {}
    def resolve(x):
        if not isinstance(x,dict): return x
        if 'Variable' in x: return resolve(x['Variable'])
        if 'Value' in x: return resolve(x['Value'])
        if 'attachmentsByRange' in x:
            value = resolve(next(iter(x['attachmentsByRange'].values())))
            if x['string']=='\ufffc': return value
            return x['string'].replace('\ufffc', value)
        if x['Type']=='Variable': return values[x['VariableName']]
        if x['Type']=='CurrentDate': return at
        if x['Type']=='ExtensionInput': return text
        return outputs[x['OutputUUID']]
    skip=None
    for action in load(name):
        kind=action['WFWorkflowActionIdentifier'].removeprefix('is.workflow.actions.')
        p=action.get('WFWorkflowActionParameters',{})
        if skip:
            if p.get('GroupingIdentifier')==skip: skip=None
            continue
        if kind=='conditional':
            if p['WFControlFlowMode']==2: continue
            lhs=resolve(p['WFInput'])
            op=p['WFCondition']
            ok={100:lambda:bool(lhs),2:lambda:lhs>resolve(p['WFDate']),0:lambda:lhs<resolve(p['WFDate'])}[op]()
            if not ok: skip=p['GroupingIdentifier']
        elif kind=='setvariable': values[p['WFVariableName']]=resolve(p['WFInput'])
        elif kind=='documentpicker.open':
            assert p['WFFileErrorIfNotFound'] is False
            value=files.get(p['WFGetFilePath'])
        elif kind=='detect.text': value=resolve(p['WFInput']) or ''
        elif kind=='text.match':
            s=resolve(p['text'])
            value=s if re.fullmatch(p['WFMatchTextPattern'],s) else ''
        elif kind=='date':
            value=at if p['WFDateActionMode']=='Current Date' else dt.datetime.fromisoformat(resolve(p['WFDateActionDate']))
        elif kind=='adjustdate':
            duration=p['WFDuration']['Value']
            assert duration['Unit']=='min' and p['WFAdjustOperation']=='Add'
            value=resolve(p['WFDate'])+dt.timedelta(minutes=int(duration['Magnitude']))
        elif kind=='format.date': value=str(resolve(p['WFDate']))
        elif kind=='documentpicker.save':
            assert p['WFSaveFileOverwrite'] and not p['WFAskWhereToSave']
            value = None
            if save_ok:
                value = p['WFFileDestinationPath']
                files[value] = resolve(p['WFInput'])
            at += dt.timedelta(seconds=save_seconds)
        elif kind=='openapp':
            assert p['WFSelectedApp']['BundleIdentifier']==p['WFAppIdentifier']
            return p['WFAppIdentifier']
        elif kind=='exit': return 'stop'
        elif kind=='openurl': return resolve(p['WFInput'])
        elif kind=='showresult': return 'message'
        elif kind=='nothing': continue
        else: raise AssertionError(kind)
        if 'UUID' in p: outputs[p['UUID']]=value

def payload(minutes):
    js="""import {handoff} from './docs/engine.js';
    const now=Date.parse(process.argv[1]);
    console.log(handoff(now+60000*Number(process.argv[2]),now))"""
    url=subprocess.check_output(['node','--input-type=module','-e',js,now.isoformat(),str(minutes)],cwd=root,text=True)
    params=parse_qs(urlparse(url.strip()).query)
    assert params['name']==['NyetScroll Unlock']
    return params['text'][0]

class WorkflowTests(unittest.TestCase):
    def test_handoff(self):
        files={}
        for minutes in (1,5,60):
            stamp=payload(minutes)
            self.assertEqual(run('Unlock',files,now,stamp),'com.burbn.instagram')
            self.assertEqual(files,{'until.txt':stamp})
            expiry=now+dt.timedelta(minutes=minutes)
            for t in (now,now+dt.timedelta(seconds=2),expiry-dt.timedelta(seconds=1)):
                self.assertEqual(run('Gate',files,t),'stop')
            self.assertEqual(run('Gate',files,expiry),'webapp://romanief.github.io/NyetScroll/')
    def test_return_requires_saved_active_pass(self):
        stamp = payload(1)
        files = {}
        self.assertEqual(run('Unlock',files,now,stamp,save_ok=False),'message')
        self.assertFalse(files)
        self.assertEqual(run('Unlock',files,now,stamp,save_seconds=60),'message')
        self.assertEqual(run('Gate',files,now+dt.timedelta(seconds=60)),
                         'webapp://romanief.github.io/NyetScroll/')
        self.assertEqual(run('Unlock',files,now,stamp,save_seconds=10),'com.burbn.instagram')
        self.assertEqual(run('Gate',files,now+dt.timedelta(seconds=10)),'stop')
        self.assertEqual(files,{'until.txt':stamp})

    def test_app_only(self):
        actions=load('Gate')
        self.assertEqual(actions[-1]['WFWorkflowActionIdentifier'],'is.workflow.actions.openurl')
        self.assertNotIn('https://',str(actions))
        self.assertEqual(run('Gate',{},now),'webapp://romanief.github.io/NyetScroll/')
    def test_settings(self):
        for pair in ('1-1','3-5','20-60','15-47'):
            self.assertEqual(run('Settings',{},now,pair),
                'https://romanief.github.io/NyetScroll/settings.html#apply='+pair)
        for pair in ('','0-5','21-1','3-61','3-5/extra'):
            self.assertEqual(run('Settings',{},now,pair),'message')

    def test_invalid(self):
        for stamp in (None,'','broken','2026-03-29T00:59:58Z','2026-03-29T02:01:00Z'):
            files={}
            self.assertEqual(run('Unlock',files,now,stamp),'message')
            self.assertFalse(files)
            if stamp: files['until.txt']=stamp
            self.assertEqual(run('Gate',files,now),'webapp://romanief.github.io/NyetScroll/')
if __name__=='__main__': unittest.main()
