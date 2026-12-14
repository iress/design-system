import { styled } from '@/styled-system/jsx';
import { col } from './Col.styles';
import type { FC, ReactNode } from 'react';
import type { IressStyledProps, ResponsiveProp } from '@/types';
import type { IressCSSProps } from '@/interfaces';
import type { UtilityValues } from '@/styled-system/types/prop-type';
import { cx } from '@/styled-system/css';
import { GlobalCSSClass } from '@/enums';

export interface IressColProps extends IressStyledProps {
  /**
   * Individual alignment of column
   */
  alignSelf?: NonNullable<IressCSSProps['alignSelf']>;

  /**
   * Any content you would like to be contained in a column.
   */
  children?: ReactNode;

  /**
   * Number of columns to offset.
   */
  offset?: ResponsiveProp<
    UtilityValues['offset'] | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11
  >;

  /**
   * Number of columns to span.
   * @default auto
   */
  span?: ResponsiveProp<
    UtilityValues['span'] | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  >;
}

const Component = styled('div', col) as FC<IressColProps>;

/**
 * Defines a column within a grid row layout.
 *
 * @example
 * ```tsx
 * import { IressCol } from '@iress-oss/ids-components';
 *
 * <IressCol span={6}>Column content</IressCol>
 * ```
 */
export const IressCol = ({ className, ...restProps }: IressColProps) => (
  <Component {...restProps} className={cx(className, GlobalCSSClass.Col)} />
);

IressCol.displayName = 'IressCol';
