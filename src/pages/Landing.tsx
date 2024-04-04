import React from 'react';
import { Flex, Heading } from '@radix-ui/themes';

import './Landing.scss';

interface Props {}

class Landing extends React.Component<Props> {
  render() {
    return (
      <Flex p="3">
        <Heading>FuzionView Client</Heading>
      </Flex>
    );
  }
}

export { Landing };
