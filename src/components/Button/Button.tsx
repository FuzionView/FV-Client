import * as React from 'react';

import './Button.scss';

interface Props {
  className?: string;
  onClick?: () => void;
  children: React.ReactNode | string;
  iconName?: string;
  size?: 'sm' | 'md' | 'lg';
}

export class Button extends React.Component<Props> {
  static defaultProps = {
    size: 'sm',
  };
  get className() {
    return ['button', this.props.className].filter(Boolean).join(' ');
  }
  render() {
    return (
      <button className={this.className} onClick={this.props.onClick} data-size={this.props.size}>
        {this.props.iconName && (
          <span className="material-symbols-outlined">{this.props.iconName}</span>
        )}
        {this.props.children}
      </button>
    );
  }
}
