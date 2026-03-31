const fs = require('fs');
const path = 'C:\\\\Users\\\\Acer\\\\Desktop\\\\New folder\\\\blackhole\\\\blackhole-app\\\\public\\\\blackhole.glb';
const file = fs.readFileSync(path, 'latin1');
const matches = file.match(/"name":"([^"]+)"/g);
if (matches) {
   const names = matches.map(m => m.split('"')[3]);
   console.log(Array.from(new Set(names)).filter(n => n.length > 2));
}