import test from 'node:test';
import assert from 'node:assert/strict';
import {tuition,housing,totalTuition,moveIn,arrivalLeft,monthlyLeft,fresh,tuitionReady} from '../dist/model.mjs';
test('Tuition totals include exchange rate and fee, independently of living funds',()=>{assert.deepEqual(tuition.map(totalTuition),[144550,143780,142400]);assert.equal(totalTuition(tuition[0])-totalTuition(tuition[1]),770);});
test('Every home accounts for first rent, deposit and setup exactly once',()=>{assert.deepEqual(housing.map(moveIn),[2800,2700,5050]);assert.deepEqual(housing.map(arrivalLeft),[3200,3300,950]);assert.deepEqual(housing.map(monthlyLeft),[350,900,-250]);});
test('Unverified third party cannot proceed, verification unlocks it',()=>{const s=fresh();assert.equal(tuitionReady(s),false);s.tuition='friend';assert.equal(tuitionReady(s),false);s.verified=true;assert.equal(tuitionReady(s),true);s.tuition='partner';s.verified=false;assert.equal(tuitionReady(s),true);});
