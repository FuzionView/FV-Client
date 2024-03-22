import React from 'react';
import { Select as S } from '@radix-ui/themes';

export type SelectOption = {
  value: string;
  label: string;
};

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
        <S.Trigger />
        <S.Content className="select content">
          <S.Group className="select group">
            <S.Label className="select label">Select Data Type</S.Label>
            {this.props.options.map(({ label, value }) => (
              <S.Item value={value} key={value}>
                {label}
              </S.Item>
            ))}
          </S.Group>
        </S.Content>
      </S.Root>
    );
  }
}
