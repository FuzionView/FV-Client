import { Box, Code, Flex, Heading } from '@radix-ui/themes';

import './Landing.scss';

export const Landing = () => (
  <Flex p="3" direction="column" gap="3">
    <Heading>FuzionView Client</Heading>

    <Box>
      Tickets are found at <Code>/ticket/:ticketNumber</Code>
    </Box>
    <Box>
      Data Provider ticket lists are found at <Code>/ticket-list/:dataProviderId</Code>
    </Box>
    <Box>
      Data Provider maps are found at <Code>/data-provider-map/:dataProviderId</Code>
    </Box>
  </Flex>
);
