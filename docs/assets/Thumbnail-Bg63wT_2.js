import { n as e, r as t } from './index-COwSLmiW.js';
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
          filter: `url(#filter0_d_1016_2599)`,
          children: [
            (0, r.jsx)(`rect`, {
              x: `46`,
              y: `188`,
              width: `660`,
              height: `91`,
              rx: `12`,
              style: { fill: n.colour.neutral[10] },
            }),
            (0, r.jsx)(`rect`, {
              x: `47`,
              y: `189`,
              width: `658`,
              height: `89`,
              rx: `11`,
              style: { stroke: n.colour.neutral[70] },
              strokeWidth: `2`,
            }),
          ],
        }),
        (0, r.jsx)(`rect`, {
          x: `76`,
          y: `220`,
          width: `385`,
          height: `27`,
          rx: `13.5`,
          style: { fill: n.colour.neutral[50] },
        }),
        (0, r.jsx)(`defs`, {
          children: (0, r.jsxs)(`filter`, {
            id: `filter0_d_1016_2599`,
            x: `44`,
            y: `187`,
            width: `664`,
            height: `95`,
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
              (0, r.jsx)(`feOffset`, { dy: `1` }),
              (0, r.jsx)(`feGaussianBlur`, { stdDeviation: `1` }),
              (0, r.jsx)(`feComposite`, { in2: `hardAlpha`, operator: `out` }),
              (0, r.jsx)(`feColorMatrix`, {
                type: `matrix`,
                values: `0 0 0 0 0.615686 0 0 0 0 0.639216 0 0 0 0 0.686275 0 0 0 0.2 0`,
              }),
              (0, r.jsx)(`feBlend`, {
                mode: `normal`,
                in2: `BackgroundImageFix`,
                result: `effect1_dropShadow_1016_2599`,
              }),
              (0, r.jsx)(`feBlend`, {
                mode: `normal`,
                in: `SourceGraphic`,
                in2: `effect1_dropShadow_1016_2599`,
                result: `shape`,
              }),
            ],
          }),
        }),
      ],
    });
export { i as default };
