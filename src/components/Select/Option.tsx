import React from 'react';
import { CheckIcon } from '@radix-ui/react-icons';
import * as S from '@radix-ui/react-select';
import cx from 'classnames';

export interface Props {
  value: string;
  label: string;
  className?: string;
}

export type Ref = HTMLDivElement;

export const Option = React.forwardRef<Ref, Props>(
  ({ className, label, ...props }, forwardedRef) => (
    <S.Item className={cx('select', 'option', className)} {...props} ref={forwardedRef}>
      <S.ItemText>{label}</S.ItemText>
      <S.ItemIndicator className="select option indicator">
        <CheckIcon />
      </S.ItemIndicator>
    </S.Item>
  ),
);

Option.displayName = 'Option';
