"use strict";
// Each exercise checks behaviour in a local Python process. No answer matching.
const codingTasks = {
 'python:3':['Parse a duration','Return a nonnegative integer from a nonempty string of ASCII decimal digits, else None. Reject whitespace, booleans and signs. Inputs have at most 20 characters.','parse(value)',[
   [['001'],1],[['0'],0],[['-2'],null],[[true],null],[[' 4'],null],[[''],null],[['२'],null],[[3],null]]],
 'dsa:1':['Sliding window','Return the length of the longest substring without repeated characters. Aim for a single pass.','distinct(text)',[
   [['abba'],2],[[''],0],[['a'],1],[['pwwkew'],3],[['dvdf'],3],[['abcaef'],5]]],
 'dsa:8':['Two pointers','Return True if two distinct positions in a sorted list sum to target. Use constant extra space.','pair(values, target)',[
   [[[1,2,4],4],false],[[[2,2],4],true],[[[-4,0,9],5],true],[[[],3],false],[[[1],2],false]]],
 'dsa:10':['Stable top k','Return the k largest numbers descending. Preserve duplicates. For k below one return an empty list. Try a heap.','top(values, k)',[
   [[[1,2,2,3],3],[3,2,2]],[[[-5,-1],3],[-1,-5]],[[[],1],[]],[[[1],-1],[]]]],
 'sql:5':['Latest event per account','SQLite tables accounts(id) and events(owner, at, seq, status). Return account ID and latest status by descending at then seq. Keep empty accounts with NULL. Sort by ID.','SQL',[
   [[['b',2,1,'late'],['b',2,2,'done'],['a',1,2,'x']],[['a','x'],['b','done'],['c',null]]],
   [[['c',4,1,'ok'],['c',3,9,'old']],[['a',null],['b',null],['c','ok']]],
   [[],[['a',null],['b',null],['c',null]]]]],
 'dataquality:2':['Reconcile deliveries','Return a dictionary of unique event counts per owner for [event_id, owner] pairs. Return None on conflicting owners.','reconcile(rows)',[
   [[[['1','A'],['1','A'],['2','B']]],{A:1,B:1}],[[[['1','A'],['1','B']]],null],[[[]],{}]]],
 'evaluation:1':['Precision','Return TP divided by all positive predictions. Return None when there are no predictions.','precision(tp, fp)',[
   [[0,0],null],[[2,6],.25],[[0,1],0],[[4,0],1],[[1,2],1/3]]],
 'timeseries:7':['Respect a label cutoff','Return decision days in input order whose entire label delay has elapsed by cutoff. A decision at the cutoff itself is ineligible.','eligible(days, cutoff, delay)',[
   [[[2,4,6,7,10],7,3],[2,4]],[[[5,3,1],4,0],[3,1]],[[[1,2],2,8],[]]]],
 'sklearn:5':['Policy cost','Return FP + 5 × FN given matching lists of binary labels and scores. Alert on equality.','cost(labels, scores, threshold)',[
   [[[1,0,1],[.5,.6,.1],.5],6],[[[],[],.5],0],[[[0,1],[.1,.9],.5],0],[[[1,1],[0,0],.5],10]]],
 'diagnosis:6':['Slice recall','Return one recall per [true positives, false negatives] pair. Use None for undefined rates.','rates(rows)',[
   [[[[0,0],[0,4],[4,1]]],[null,0,.8]],[[[]],[]],[[[[2,0],[1,1]]],[1,.5]]]],
 'rag:6':['Retrieval coverage','Return the fraction of distinct gold documents present in the first k results. Repeated hits occupy slots. Empty gold means None.','recall(ids, gold, k)',[
   [[['a','a','b'],['a','b'],2],.5],[[[],['a'],3],0],[[['x'],[],1],null],[[['a'],['a','a'],1],1]]],
 'pytorch:8':['Weight unequal batches','Given [mean loss, size] pairs, return mean loss per example. Return None if total size is zero.','mean_loss(batches)',[
   [[[[1,3],[5,1]]],2],[[[]],null],[[[[3,0]]],null],[[[[2,4],[4,4]]],3]]]
};
