import { IressInput } from '@/main';

export function InputActions() {
  return (
    <IressInput
      placeholder="Input with action button"
      actions={[
        {
          icon: 'content_copy',
          children: 'Copy to clipboard',
          onClick: () => {
            void navigator.clipboard.writeText('Copied text!');
          },
        },
      ]}
    />
  );
}
