import { n as e, r as t } from './index-ByTGdXo_.js';
import { t as n } from './css-vars-DKYzcjb6-DBg-8Fxl.js';
var r = t(),
  i = () =>
    (0, r.jsxs)(`svg`, {
      viewBox: `0 0 751 467`,
      fill: `none`,
      xmlns: `http://www.w3.org/2000/svg`,
      className: e(),
      children: [
        (0, r.jsx)(`rect`, {
          width: `751`,
          height: `467`,
          style: { fill: n.colour.neutral[20] },
        }),
        (0, r.jsxs)(`g`, {
          filter: `url(#filter0_d_1008_2331)`,
          children: [
            (0, r.jsx)(`rect`, {
              x: `236`,
              y: `101`,
              width: `266`,
              height: `237`,
              rx: `25`,
              style: { fill: n.colour.neutral[10] },
            }),
            (0, r.jsx)(`rect`, {
              x: `236.25`,
              y: `101.25`,
              width: `265.5`,
              height: `236.5`,
              rx: `24.75`,
              stroke: `#091E42`,
              strokeOpacity: `0.15`,
              strokeWidth: `0.5`,
            }),
          ],
        }),
        (0, r.jsx)(`rect`, {
          x: `257`,
          y: `282`,
          width: `150`,
          height: `27`,
          rx: `13.5`,
          style: { fill: n.colour.neutral[50] },
        }),
        (0, r.jsx)(`path`, {
          d: `M236.5 126C236.5 112.745 247.245 102 260.5 102H477C490.255 102 501 112.745 501 126V257H236.5V126Z`,
          style: { fill: n.colour.primary.surface },
        }),
        (0, r.jsx)(`defs`, {
          children: (0, r.jsxs)(`filter`, {
            id: `filter0_d_1008_2331`,
            x: `231`,
            y: `99`,
            width: `276`,
            height: `247`,
            filterUnits: `userSpaceOnUse`,
            colorInterpolationFilters: `sRGB`,
            children: [
              (0, r.jsx)(`feFlood`, {
                floodOpacity: `0`,
                result: `BackgroundImageFix`,
              }),
              (0, r.jsx)(`feColorMatrix`, {
                in: `SourceAlpha`,
                type: `matrix`,
                values: `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0`,
                result: `hardAlpha`,
              }),
              (0, r.jsx)(`feOffset`, { dy: `3` }),
              (0, r.jsx)(`feGaussianBlur`, { stdDeviation: `2.5` }),
              (0, r.jsx)(`feColorMatrix`, {
                type: `matrix`,
                values: `0 0 0 0 0.0352941 0 0 0 0 0.117647 0 0 0 0 0.258824 0 0 0 0.2 0`,
              }),
              (0, r.jsx)(`feBlend`, {
                mode: `normal`,
                in2: `BackgroundImageFix`,
                result: `effect1_dropShadow_1008_2331`,
              }),
              (0, r.jsx)(`feBlend`, {
                mode: `normal`,
                in: `SourceGraphic`,
                in2: `effect1_dropShadow_1008_2331`,
                result: `shape`,
              }),
            ],
          }),
        }),
      ],
    });
export { i as default };
