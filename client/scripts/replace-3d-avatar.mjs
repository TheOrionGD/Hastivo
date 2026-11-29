import fs from 'fs';

function replaceInFile(filePath, oldImport, newImport, oldTag, newTag) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (content.includes(oldImport)) {
    content = content.replace(oldImport, newImport);
    content = content.replace(oldTag, newTag);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated:', filePath);
  } else {
    console.log('Skipped (no match):', filePath);
  }
}

// 1. Hero.jsx
replaceInFile(
  'p:/Hastivo/client/src/components/landing/Hero.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="h-full w-full" />',
  '<SignAvatarVisual className="h-full w-full" label="Hastivo Real-time Sign AI" />'
);

// 2. Stories.jsx
replaceInFile(
  'p:/Hastivo/client/src/components/landing/Stories.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="relative h-full w-full" label="Large close-up of the Hastivo avatar signing" />',
  '<SignAvatarVisual className="relative h-full w-full" label="Hastivo Intelligent Sign Language Synthesis" />'
);

// 3. Splash.jsx
replaceInFile(
  'p:/Hastivo/client/src/components/splash/Splash.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="h-full w-full" />',
  '<SignAvatarVisual className="h-full w-full" label="Hastivo Interactive Assistant" />'
);

// 4. Onboarding.jsx
replaceInFile(
  'p:/Hastivo/client/src/components/onboarding/Onboarding.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="onboarding-avatar" />',
  '<SignAvatarVisual className="onboarding-avatar min-h-[300px]" label="Hastivo Guided Onboarding" />'
);

// 5. AuthLayout.jsx
replaceInFile(
  'p:/Hastivo/client/src/components/auth/AuthLayout.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="h-full w-full" />',
  '<SignAvatarVisual className="h-full w-full" label="Hastivo Secure Access" />'
);

// 6. GuestISLExplorerPage.jsx
replaceInFile(
  'p:/Hastivo/client/src/pages/guest/GuestISLExplorerPage.jsx',
  'import { AvatarStage } from "@/components/three/AvatarStage";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarStage className="w-full h-full" />',
  '<SignAvatarVisual className="w-full h-full" label="Indian Sign Language Explorer" />'
);

// 7. AvatarSettingsPage.jsx
replaceInFile(
  'p:/Hastivo/client/src/pages/hastivo/AvatarSettingsPage.jsx',
  'import AvatarScene, { AVATAR_MODELS } from "@/components/three/AvatarScene";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";\nconst AVATAR_MODELS = [{ id: "default", name: "Hastivo Neural Model" }];',
  '<AvatarScene className="h-full w-full" modelType={selectedVariant} />',
  '<SignAvatarVisual className="h-full w-full" label="Avatar Configuration Visualizer" />'
);

// 8. ISLExplorerPage.jsx
replaceInFile(
  'p:/Hastivo/client/src/pages/hastivo/ISLExplorerPage.jsx',
  'import AvatarScene from "@/components/three/AvatarScene";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarScene stage={1} />',
  '<SignAvatarVisual className="h-full w-full" label="ISL Dictionary Visual Guide" />'
);

// 9. VideoProcessingStudioPage.jsx
replaceInFile(
  'p:/Hastivo/client/src/pages/hastivo/VideoProcessingStudioPage.jsx',
  'import AvatarScene from "@/components/three/AvatarScene";',
  'import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";',
  '<AvatarScene stage={1} />',
  '<SignAvatarVisual className="h-full w-full" label="Video Sign Processor Synthesis" />'
);

console.log('Replacement finished!');
