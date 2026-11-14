/* Navigation compatibility only. Phonology editing is owned by React. */
'use strict';
let soundPage='chart',soundInventoryCode='1C',soundEditorMode='inventory';
function sharedSoundConfig(){return SoundSystem.upgrade(lang()).lab}
function drawSounds(){
 if(document.body.classList.contains('modern-active')){render();return;}
 $('breadcrumb').textContent='Phonology';
 $('view').innerHTML='<section class="card"><h1>Phonology</h1><p>The sound-system editor is available in the current interface.</p><a href="'+esc(location.pathname+location.hash)+'">Open Phonology</a></section>';
}
