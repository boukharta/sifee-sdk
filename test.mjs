import assert from 'node:assert/strict';
import {compare, changes} from './sifee.mjs';
const rates = {A:[2,8], B:[3,4]};
assert.deepEqual(compare(rates,10000,5000), [['B',.05],['A',.06]]);
assert.deepEqual(compare(rates,0,0), [['A',0],['B',0]]);
assert.deepEqual(changes(rates,{B:[2,6],C:[0,0]}), {B:[-1,2]});
for (const args of [[rates,-1,0],[rates,0,1.5],[{A:[0,NaN]},0,0],[{A:[-1,2]},1,0]]) {
  assert.throws(() => compare(...args), RangeError);
}

import {parsePrices} from './sifee.mjs';
const offer = {kind:'api', provider:'P', model:'A', input:0, output:2};
const sample = {version:1, currency:'USD', checked:'2026-12-31T00:00:00Z',
                count:2, prices:[offer, {kind:'gpu'}]};
assert.deepEqual(parsePrices(sample).rates, {'P / A':[0,2]});
for (const patch of [{count:3}, {currency:'EUR'}, {prices:[offer,offer]},
                     {prices:[offer,{...offer,model:'B',input:-1}]}]) {
  assert.throws(() => parsePrices({...sample,...patch}));
}
