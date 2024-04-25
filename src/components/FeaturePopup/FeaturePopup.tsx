import { renderToString } from 'react-dom/server';
import { LAYERS } from '@constants';
import { Badge, Box, Flex, Heading, Table, Text } from '@radix-ui/themes';
import { LayerId, MUMPFeature } from '@types';

import './FeaturePopup.scss';

interface RowProps {
  label: string;
  property: MUMPFeature['properties'][keyof MUMPFeature['properties']];
}

const Row = ({ label, property }: RowProps) => {
  if (!property) return null;

  return (
    <Table.Row>
      <Table.Cell>{label}</Table.Cell>
      <Table.Cell>{property}</Table.Cell>
    </Table.Row>
  );
};

interface NearbyFeatureProps {
  feature: MUMPFeature;
}

/** This is an unfortunately hacky way to get the leaflet popup to call a
 * function that will open a new popup on the map for a nearby feature. */
const NearbyFeatureBadge = ({ feature }: NearbyFeatureProps) => {
  const innerHTML = {
    __html: `
      <a onClick={window.handleClickNearbyFeature(${feature.properties.id})}>
        ${feature.properties.id}
      </a>
    `,
  };
  return (
    <Badge size="3">
      <span dangerouslySetInnerHTML={innerHTML} />
    </Badge>
  );
};

interface FeaturePopupProps {
  intersections?: MUMPFeature[];
  feature: MUMPFeature;
}

/** This is the popup that appears when you click on a feature in the map (e.g.
 * a sewer line). Because leaflet can't render react, we have to render it to a
 * string using the featurePopupToString function below. There is some hackiness
 * here that allow the popup to populate a list of nearby features. */
export const FeaturePopup = ({ feature, intersections }: FeaturePopupProps) => {
  let icon = 'fg-point';
  if (feature.geometry.type === 'LineString') {
    icon = 'fg-polyline-pt';
  } else if (feature.geometry.type === 'Polygon') {
    icon = 'fg-polygon-o';
  }

  const color = LAYERS[feature.properties.feature_class as LayerId].color;

  return (
    <Flex className="feature-popup" gap="2" direction="column">
      <Heading size="5">
        <Flex direction="row" gap="2" align="center">
          <Flex
            direction="column"
            justify="center"
            style={{ backgroundColor: color, borderRadius: 'var(--radius-2)' }}
            p="1"
          >
            <i
              className={`${icon}`}
              style={{ color: 'white', fontSize: 'var(--font-size-7)', lineHeight: '1em' }}
            />
          </Flex>
          <Box> Feature ID: {feature.properties.id}</Box>
        </Flex>
      </Heading>
      <Table.Root variant="surface" size={'1'}>
        <Row label="Feature Class" property={feature.properties.feature_class_name} />
        <Row label="Dataset" property={feature.properties.dataset_name} />
        <Row label="Data Owner" property={feature.properties.owner_name} />
        <Row label="Material" property={feature.properties.material} />
        <Row label="Status (OCC)" property={feature.properties.status} />
        <Row label="Ticket Number" property={feature.properties.ticket_no} />
        <Row label="Updated At" property={feature.properties.updated_at} />
      </Table.Root>
      {!!intersections?.length && (
        <Flex gap={'1'} align="baseline" wrap="wrap">
          <Badge color="gray" size="3">
            Nearby Features
          </Badge>
          {intersections?.map((f) => <NearbyFeatureBadge key={f.properties.id} feature={f} />)}
        </Flex>
      )}
    </Flex>
  );
};

export const featurePopupToString = (props: FeaturePopupProps) =>
  renderToString(<FeaturePopup {...props} />);
