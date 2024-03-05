import React from 'react';
import { Button } from '@components';
import * as S from '@radix-ui/react-select';

import { Option, Props as OptionProps } from './Option';

import './Select.scss';

export type SelectOption = Pick<OptionProps, 'label' | 'value'>;

interface Props {
  placeholder?: string;
  options: SelectOption[];
  defaultValue: SelectOption;
  onChange: (value: string) => void;
}

interface State {
  current: SelectOption;
}

export class Select extends React.Component<Props, State> {
  static defaultProps = {
    placeholder: 'Select',
  };

  state = {
    current: this.props.defaultValue,
  };

  onSelectItem = (value: string) => {
    const selectedOption = this.props.options.find((opt) => opt.value === value);
    if (selectedOption) {
      this.setState({
        current: selectedOption,
      });
    }
    this.props.onChange(value);
  };

  render() {
    return (
      <S.Root defaultValue={this.state.current.value} onValueChange={this.onSelectItem}>
        <S.Trigger className="select trigger" asChild>
          <Button rightIconName="expand_more">
            {this.state.current.label ?? this.props.placeholder}
          </Button>
        </S.Trigger>
        <S.Content className="select content">
          <S.Viewport className="select viewport">
            <S.Group className="select group">
              <S.Label className="select label">Select Data Type</S.Label>
              {this.props.options.map(({ label, value }) => (
                <Option label={label} value={value} key={value} />
              ))}
            </S.Group>
          </S.Viewport>
        </S.Content>
      </S.Root>
    );
  }
}

export default Select;
