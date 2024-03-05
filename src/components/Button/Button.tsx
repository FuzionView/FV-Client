import * as React from 'react';

import './Button.scss';

interface BaseProps {
  className?: string;
  onClick?: () => void;
  children: React.ReactNode | string;
  iconName?: string;
  rightIconName?: string;
  size?: 'sm' | 'md' | 'lg';
  innerRef?: React.ForwardedRef<HTMLButtonElement>;
}

class ButtonBase extends React.Component<BaseProps> {
  static defaultProps = {
    size: 'sm',
  };

  get className() {
    return ['button', this.props.className].filter(Boolean).join(' ');
  }

  render() {
    const { onClick, size, iconName, children, rightIconName, innerRef, ...rest } = this.props;
    return (
      <button
        onClick={onClick}
        data-size={size}
        ref={innerRef}
        {...rest}
        className={this.className}
      >
        {iconName && <span className="material-symbols-outlined">{iconName}</span>}
        {children}
        {rightIconName && <span className="material-symbols-outlined">{rightIconName}</span>}
      </button>
    );
  }
}

interface ButtonProps extends BaseProps {
  [key: string]: unknown;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <ButtonBase innerRef={ref} {...props} />
));
