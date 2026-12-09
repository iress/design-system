import { IressIcon, IressTable, IressText } from '@/main';
import { FA_TO_MATERIAL_MAP } from '../helpers/iconMapping';

export function IconMigrationReference() {
  return (
    <IressTable
      caption="Font Awesome to Material Symbols Migration Reference"
      hiddenCaption
      compact
      columns={[
        {
          key: 'fontAwesome',
          label: 'Font Awesome',
          format: (icon: never) => (
            <IressText>
              <IressIcon type="fontawesome" name={icon} /> ({icon})
            </IressText>
          ),
        },
        {
          key: 'materialSymbols',
          label: 'Material Symbols',
          format: (icon: never) => (
            <IressText>
              <IressIcon name={icon} /> ({icon})
            </IressText>
          ),
        },
      ]}
      rows={Object.entries(FA_TO_MATERIAL_MAP).map(
        ([fontAwesome, materialSymbols]) => ({
          fontAwesome,
          materialSymbols,
        }),
      )}
      scope="col"
    />
  );
}
