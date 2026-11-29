import React, { useState, useEffect } from "react";
import { useTutorial } from "@/context/TutorialContext";
import { FeatureTutorialModal } from "./FeatureTutorialModal";
import { FeatureDocumentationModal } from "./FeatureDocumentationModal";
import { PersistentTutorialTag } from "./PersistentTutorialTag";

/**
 * UniversalTutorialGate
 *
 * Wraps any feature screen or page.
 * - If user has never completed the tutorial for `featureId`, displays the spatial tutorial modal.
 * - Shields operational feature controls until "Get Started" is clicked.
 * - Renders a persistent "Tutorial" tag in the header or designated corner for voluntary revisits.
 */
export function UniversalTutorialGate({ featureId, children, showPersistentTag = true }) {
  const {
    registry,
    isTutorialCompleted,
    loading,
    activeTutorialId,
    activeDocsId,
    openTutorial,
    closeTutorial,
    openDocs,
    closeDocs,
  } = useTutorial();

  const feature = registry[featureId];
  const completed = isTutorialCompleted(featureId);

  // Replay modal state (when user clicks persistent tag)
  const isVoluntaryReplay = activeTutorialId === featureId;
  const isViewingDocs = activeDocsId === featureId;

  // First-time gate: if not completed and not loading, show tutorial
  const showFirstTimeTutorial = !loading && !completed && !isViewingDocs;

  if (!feature) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Underlying Feature Component Content */}
      <div
        className={`transition-all duration-500 ${
          showFirstTimeTutorial ? "filter blur-sm pointer-events-none select-none opacity-40" : ""
        }`}
      >
        {children}
      </div>

      {/* First-Time Tutorial Gate (Inescapable until Get Started) */}
      {showFirstTimeTutorial && (
        <FeatureTutorialModal
          feature={feature}
          isReplay={false}
          onClose={() => {}}
          onOpenDocs={(id) => openDocs(id)}
        />
      )}

      {/* Voluntary Replay Modal */}
      {isVoluntaryReplay && !isViewingDocs && (
        <FeatureTutorialModal
          feature={feature}
          isReplay={true}
          onClose={closeTutorial}
          onOpenDocs={(id) => openDocs(id)}
        />
      )}

      {/* Dedicated Documentation Modal */}
      {isViewingDocs && (
        <FeatureDocumentationModal
          feature={feature}
          onBack={() => {
            closeDocs();
            openTutorial(featureId);
          }}
          onClose={() => {
            closeDocs();
            closeTutorial();
          }}
        />
      )}
    </>
  );
}
