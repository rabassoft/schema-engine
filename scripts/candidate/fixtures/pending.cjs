const { chromium } = require('@playwright/test');
const { build } = require('esbuild');
(async () => {
  const browser = await chromium.launch();
  try {
    const js = (
      await build({
        stdin: {
          contents: `
 import '@angular/compiler';
 import { Component,signal,model,Input,Output } from '@angular/core';
 import {transformedValue} from '@angular/forms/signals';
 import {bootstrapApplication} from '@angular/platform-browser';
 import {SchemaFormDirective,SchemaControlOutlet,provideSchemaControls,provideSchemaEngineAngularNative} from '@rabassoft/schema-engine-angular';
 import {SchemaItemDirective} from '@rabassoft/schema-engine-angular/item';
 import {applyFormOperation,compileFormDefinition} from '@rabassoft/schema-engine';
 class Num{
 value=model(null);
 raw=transformedValue(this.value,{parse:t=>!t?{value:null}:/^[0-9]+(,[0-9]+)?$/.test(t)?{value:Number(t.replace(',','.'))}:{error:{kind:'parse',message:'Not numeric'}},format:v=>v==null?'':String(v).replace('.',',')});
 }
 Input({isSignal:true,alias:'value'})(Num.prototype,'value');Output('valueChange')(Num.prototype,'value');
 Component({selector:'custom-num',template:'<input [value]="raw()" (input)="raw.set($any($event.target).value)"/>'})(Num);
 class Frame{}
 Component({imports:[SchemaControlOutlet],template:'<ng-container schemaControl />'})(Frame);
const {step,custom,delay}=window.run;
const schema = {type:'object',properties:{n:{type:'number'},other:{type:'number'}}};
const steps = ['n','other'].map(id=>({id,kind:'wizard-step',label:id,children:[id]}));
const {definition}=compileFormDefinition({schema,uiSchema:{presentation:[{kind:'wizard',id:'w',label:'Wizard',steps}]}});
const initial={n:5,other:5};
window.events=[];window.intentions=[];
class App{
 config=signal({formId:'browser',schema,definition,value:initial,baselineValue:initial,locale:'es-ES',validator:{validate:()=>({valid:true,issues:[]})},wizardState:{selectedStepId:step}});
 intentions=window.intentions;
 edit(op,e) {
   const snap=e.snapshot();
   const action=step==='n'?'next':'complete';
   const request=step==='n'?e.requestWizardNext():e.requestWizardComplete();
   window.events.push([this.config().value[step],op.value??null,e.pendingEdits(),snap.valid,snap.wizard.controls[action],request.success,request.diagnostics[0]?.code]);
   setTimeout(()=>this.config.update(c=>{
     const a=applyFormOperation(definition,c.value,op);
     if(!a.success)throw Error('Stale operation');
     return {...c,value:a.value};
   }),delay);
 }
 read(){return this.config().value[step]??'missing'}
}
Component({selector:'app-root',imports:[SchemaFormDirective],template:'<form #editor="schemaForm" [schemaForm]="config()" (schemaOperation)="edit($event,editor)" (schemaWizardIntention)="intentions.push($event)"></form><p>{{editor.snapshot()?.valid}}/{{editor.pendingEdits().length}}/{{read()}}</p>'})(App);
bootstrapApplication(App,{providers:[custom?provideSchemaControls({frame:Frame,controls:{number:{use:Num}}}):provideSchemaEngineAngularNative()]}).then(ref=>window.app=ref);
`,
          resolveDir: process.cwd(),
        },
        bundle: true,
        format: 'iife',
        write: false,
      })
    ).outputFiles[0].text;
    const assert = require('node:assert/strict');
    const completed = new Set();
    await Promise.all(
      [false, true].flatMap((custom) =>
        ['n', 'other'].map(async (step) => {
          for (const delay of [0, 100, 150, 250, 400])
            for (const last of ['5', '']) {
              const page = await browser.newPage();
              const errors = [];
              try {
                page.setDefaultTimeout(7000);
                page.on('pageerror', (e) => errors.push(String(e)));
                page.on('console', (m) => {
                  if (m.type() === 'error') errors.push(m.text());
                });
                await page.setContent('<app-root></app-root>');
                await page.evaluate((o) => (window.run = o), {
                  step,
                  custom,
                  delay,
                });
                await page.addScriptTag({ content: js });
                await page.waitForFunction(
                  () =>
                    window.app &&
                    document.querySelectorAll('input').length === 2,
                );
                const button = step === 'n' ? '--next' : '--complete';
                const initial = await page.evaluate(
                  ({ step, last, button }) => {
                    const el =
                      document.querySelectorAll('input')[step === 'n' ? 0 : 1];
                    el.focus();
                    for (const text of ['57', last]) {
                      el.value = text;
                      el.dispatchEvent(
                        new globalThis.Event('input', { bubbles: true }),
                      );
                    }
                    el.blur();
                    window.app.tick();
                    const control = document.querySelector(
                      'button[id$="' + button + '"]',
                    );
                    control.click();
                    return [
                      document.querySelector('p').textContent,
                      control.disabled,
                      window.intentions.length,
                    ];
                  },
                  { step, last, button },
                );
                assert.deepEqual(initial, ['true/1/5', true, 0]);
                await page.waitForFunction(
                  (last) =>
                    window.events.length === 2 &&
                    document.querySelector('p').textContent ===
                      'true/0/' + (last || 'missing'),
                  last,
                );
                const state = await page.evaluate(() => [
                  window.events,
                  window.intentions.length,
                ]);
                const event = (from, to) => [
                  from,
                  to,
                  [[step]],
                  true,
                  false,
                  false,
                  'PENDING_CONFIRMATION',
                ];
                assert.deepEqual(state, [
                  [event(5, 57), event(57, last ? 5 : null)],
                  0,
                ]);
                await page.locator('button[id$="' + button + '"]').click();
                assert.equal(
                  await page.evaluate(() => window.intentions.length),
                  1,
                );
                assert.deepEqual(errors, []);
                completed.add(JSON.stringify([custom, step, delay, last]));
              } catch (error) {
                console.error({ step, last, custom, delay, errors });
                throw error;
              } finally {
                await page.close();
              }
            }
        }),
      ),
    );
    assert.equal(completed.size, 40);
    console.log(completed.size + '/40 wizard confirmation checks');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
