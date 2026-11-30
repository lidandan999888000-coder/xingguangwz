import { ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { PetAdoptionView } from '../features/pet/PetAdoptionView';
import { PetSanctuaryView } from '../features/pet/PetSanctuaryView';
import { usePetCompanion } from '../hooks/usePetCompanion';

export function PetPage() {
  const {
    dashboard,
    loading,
    error,
    refresh,
    adoptPet,
    petCompanion,
    accompanyPet,
    playWithPet,
    feedPet,
    redeemItem,
    equipDecor,
    claimTaskReward,
    resetDemo,
  } = usePetCompanion();

  if (loading && !dashboard) {
    return (
      <div className="py-10">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="py-12">
        <ErrorState message={error ?? undefined} onRetry={refresh} />
      </div>
    );
  }

  if (!dashboard.pet) {
    return (
      <PetAdoptionView
        speciesList={dashboard.speciesList}
        onAdopt={async (speciesId, nickname) => {
          await adoptPet(speciesId, nickname);
        }}
      />
    );
  }

  return (
    <PetSanctuaryView
      dashboard={dashboard}
      onPet={petCompanion}
      onAccompany={accompanyPet}
      onPlay={playWithPet}
      onFeed={feedPet}
      onRedeem={redeemItem}
      onEquipDecor={equipDecor}
      onClaimTask={claimTaskReward}
      onResetDemo={resetDemo}
    />
  );
}
