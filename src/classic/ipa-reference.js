/* A selectable reference subset. Custom inventory entries use the language's own units. */
const ipaConsonantPlaces=['Bilabial','Labiodental','Dental','Alveolar','Postalveolar','Retroflex','Palatal','Velar','Uvular','Pharyngeal','Glottal'];
const ipaConsonantRows=[
 ['Plosive',['p b','','','t d','','ʈ ɖ','c ɟ','k ɡ','q ɢ','','ʔ']],
 ['Nasal',['m','ɱ','','n','','ɳ','ɲ','ŋ','ɴ','','']],
 ['Trill',['ʙ','','','r','','','','','ʀ','','']],
 ['Tap or flap',['','ⱱ','','ɾ','','ɽ','','','','','']],
 ['Fricative',['ɸ β','f v','θ ð','s z','ʃ ʒ','ʂ ʐ','ç ʝ','x ɣ','χ ʁ','ħ ʕ','h ɦ']],
 ['Lateral fricative',['','','','ɬ ɮ','','','','','','','']],
 ['Approximant',['','ʋ','','ɹ','','ɻ','j','ɰ','','','']],
 ['Lateral approximant',['','','','l','','ɭ','ʎ','ʟ','','','']],
 ['Affricate examples',['','','','t͡s d͡z','t͡ʃ d͡ʒ','','','','','','']]
];
const ipaExtraConsonants=['w','ʍ','ɥ','ʜ','ʢ','ʡ','ɕ','ʑ','ɺ','ɧ'];
const ipaVowelPlaces=['Front','Central','Back'];
const ipaVowelRows=[
 ['Close',['i y','ɨ ʉ','ɯ u']],
 ['Near-close',['ɪ ʏ','','ʊ']],
 ['Close-mid',['e ø','ɘ ɵ','ɤ o']],
 ['Mid',['','ə','']],
 ['Open-mid',['ɛ œ','ɜ ɞ','ʌ ɔ']],
 ['Near-open',['æ','ɐ','']],
 ['Open',['a ɶ','','ɑ ɒ']]
];
const ipaClassSuggestions={
 Nasals:'m ɱ n ɳ ɲ ŋ ɴ',
 Stops:'p b t d ʈ ɖ c ɟ k ɡ g q ɢ ʔ',
 Fricatives:'ɸ β f v θ ð s z ʃ ʒ ʂ ʐ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ ɬ ɮ ɕ ʑ',
 FrontVowels:'i y ɪ ʏ e ø ɛ œ æ a ɶ',
 BackVowels:'ɯ u ʊ ɤ o ʌ ɔ ɑ ɒ',
 CloseVowels:'i y ɨ ʉ ɯ u'
};
