import assert from 'node:assert/strict';
import test from 'node:test';
import { shelfGroups, shelfSlots } from '../src/lib/shelfArticles.ts';
test('all 31 documents have unique product bindings in the correct categories',()=>{
 assert.deepEqual(shelfGroups.map(g=>g.articles.length),[9,11,11]);
 const articles=shelfGroups.flatMap(g=>g.articles);assert.equal(new Set(articles.map(a=>a.id)).size,31);
 for(const group of shelfGroups)for(const a of group.articles){assert.equal(a.category,group.id);assert.match(a.href,/^https:\/\/pdqu8vr1mv\.feishu\.cn\/wiki\//);}
});
test('shelf slots fit each product and preserve row order',()=>{
 for(const count of [9,11]){const slots=shelfSlots(count);assert.equal(slots.length,count);assert.deepEqual([0,1,2].map(r=>slots.filter(s=>s.row===r).length),count===9?[3,3,3]:[4,4,3]);
 slots.forEach((s,i)=>{assert.equal(s.index,i);assert.ok(Math.abs(s.x)+.32<1.30);assert.ok(s.y+1.13<5.32);});}
});
