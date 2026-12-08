import { IressImage, IressStack, IressText } from '@/main';

export function ImageMaxWidth() {
  return (
    <IressStack gap="md">
      <IressText element="h3">70</IressText>
      <IressImage
        src="https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp"
        alt="Placeholder image"
        maxWidth={70}
      />

      <IressText element="h3">250px</IressText>
      <IressImage
        src="https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp"
        alt="Placeholder image"
        maxWidth="250px"
      />

      <IressText element="h3">50%</IressText>
      <IressImage
        src="https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp"
        alt="Placeholder image"
        maxWidth="50%"
      />

      <IressText element="h3">undefined</IressText>
      <IressImage
        src="https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp"
        alt="Placeholder image"
      />
    </IressStack>
  );
}
