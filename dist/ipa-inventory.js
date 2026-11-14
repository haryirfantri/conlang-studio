/* Shared inventory metadata for classic diagnostic links and the React adapter. */
'use strict';

const inventoryGroups={
 C:[['1C','Single consonants'],['2C','Two-part clusters'],['3C','Three-part clusters']],
 V:[['1V','Monophthongs'],['2V','Diphthongs'],['3V','Triphthongs']],
 K:[['1K','Single consonants'],['2K','Two-part clusters'],['3K','Three-part clusters']],
 T:[['T','Tones']]
};
const inventoryRoles={C:'Onset',V:'Nucleus',K:'Coda',T:'Tone'};
let chartInventoryCode='1C';
