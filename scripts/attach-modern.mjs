import {readFileSync,writeFileSync} from 'node:fs';
const legacy=readFileSync('dist/index.html','utf8');
// The bridge shares the existing classic-script lexical environment; UI is isolated in its own IIFE.
const bridge=readFileSync('ui/legacy-bridge.js','utf8');
writeFileSync('dist/application.js',readFileSync('dist/application.js','utf8')+'\n;\n'+bridge);
const html=legacy.replace('</head>','<link rel="stylesheet" href="modern/studio-modern.css"></head>').replace('<body>','<body><div id="studio-root"></div>').replace('</body>','<script src="modern/studio-modern.js"></script></body>');
writeFileSync('dist/index.html',html);
console.log('Attached React interface and single-authority v46 bridge.');
