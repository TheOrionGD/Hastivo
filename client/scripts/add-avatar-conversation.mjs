import fs from 'fs';

let c = fs.readFileSync('p:/Hastivo/client/src/pages/hastivo/RealTimeConversationPage.jsx', 'utf8');

if (!c.includes('AvatarStage')) {
  c = 'import { AvatarStage } from "@/components/three/AvatarStage";\n' + c;
  
  const oldRemote = '<span className="text-xs text-text-3">Remote Video ({meta.name} Speech STT)</span>';
  const newRemote = '<AvatarStage className="w-full h-full" label="Real-time 3D Avatar Sign Translation" />';
  
  c = c.replace(oldRemote, newRemote);
  fs.writeFileSync('p:/Hastivo/client/src/pages/hastivo/RealTimeConversationPage.jsx', c, 'utf8');
  console.log('RealTimeConversationPage upgraded with 3D Avatar translation panel!');
} else {
  console.log('Already has AvatarStage');
}
