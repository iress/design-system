import { IressAvatar, IressAvatarGroup } from '@/main';

export function AvatarGroupCustomOverflowLabel() {
  return (
    <IressAvatarGroup
      compact
      max={2}
      overflowLabel={(count) => `+${count} awesome users`}
    >
      <IressAvatar mode={30}>MT</IressAvatar>
      <IressAvatar mode={20}>HM</IressAvatar>
      <IressAvatar mode={50}>TL</IressAvatar>
      <IressAvatar mode={10}>JD</IressAvatar>
    </IressAvatarGroup>
  );
}
