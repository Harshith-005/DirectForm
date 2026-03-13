const fs = require('fs');
const path = require('path');

const directories = [
  'src/app/(auth)',
  'src/app/(dashboard)',
  'src/app/docs',
  'src/app/thanks'
];

function processDirectory(directory) {
  const items = fs.readdirSync(directory);
  items.forEach(item => {
    const fullPath = path.join(directory, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // 1. Swap min-h-screen bg-white or h-screen bg-white to bg-background
      content = content.replace(/className="(min-)?h-screen bg-white/g, 'className="$1h-screen bg-background');
      
      // 2. Swap standard component bg-white to bg-card, except for toggle knobs (w-4 h-4 bg-white)
      content = content.replace(/bg-white border border-/g, 'bg-card border border-');
      content = content.replace(/bg-white rounded-md/g, 'bg-card rounded-md');
      
      // 3. Swap text-black to text-foreground (except in specific cases)
      content = content.replace(/text-black/g, 'text-foreground');
      
      fs.writeFileSync(fullPath, content);
      console.log(`Updated ${fullPath}`);
    }
  });
}

directories.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (fs.existsSync(fullPath)) {
    processDirectory(fullPath);
  }
});
