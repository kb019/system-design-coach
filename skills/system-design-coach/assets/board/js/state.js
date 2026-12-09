'use strict';
/* Shared state: the diagram, the view, selection, server data, and undo and redo. Other files read and change these directly. */

const svg = $('#svg'),
  world = $('#world');
let state = { nodes: [], edges: [], notes: { requirements: '', estimates: '', api: '', datamodel: '' } };
let view = { tx: 60, ty: 40, k: 1 };
let sel = null;
let undoStack = [],
  redoStack = [];
let problem = null,
  review = null,
  submission = null;
let waitingFor = 0,
  waitingSince = 0;
let preview = null;
let showRef = false,
  savedView = null;
let drag = null,
  online = false,
  firstPoll = true,
  seenReviewKey = '';
let sugState = loadStore('sdc-sug', {});
let cloud = null,
  cloudView = null,
  seenCloudKey = '';
/* The Coach tab's thread: your submissions and Claude's reviews, from conversation.jsonl. */
let conversation = [],
  seenConversationKey = '',
  shownWaiting = 0;
const cloudTarget = () => (cloudView && cloud?.targets?.[cloudView]) || null;

const snapshot = () => JSON.stringify({ nodes: state.nodes, edges: state.edges, notes: state.notes });
function checkpoint() {
  undoStack.push(snapshot());
  if (undoStack.length > 200) undoStack.shift();
  redoStack = [];
}
function restore(s) {
  const o = JSON.parse(s);
  state.nodes = o.nodes;
  state.edges = o.edges;
  state.notes = o.notes;
}
function undo() {
  if (!undoStack.length) return;
  redoStack.push(snapshot());
  restore(undoStack.pop());
  sel = null;
  changed();
  syncNotes();
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(snapshot());
  restore(redoStack.pop());
  sel = null;
  changed();
  syncNotes();
}
function changed() {
  render();
  renderInspector();
  scheduleSave();
  renderStages();
}
function nextId(prefix, list) {
  const ids = new Set(list.map(x => x.id));
  let i = 1;
  while (ids.has(prefix + i)) i++;
  return prefix + i;
}
const getNode = id => state.nodes.find(n => n.id === id);
const getEdge = id => state.edges.find(e => e.id === id);
const saveSugState = () => saveStore('sdc-sug', sugState);
