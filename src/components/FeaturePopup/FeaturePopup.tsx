import { TICKET_VIEWER_LAYERS } from '@constants';
import { Badge, Box, Flex, Heading, Table } from '@radix-ui/themes';
import { MUMPFeature } from '@types';
import color from 'color';
import { renderToString } from 'react-dom/server';

import './FeaturePopup.scss';

interface RowProps {
  label: string;
  showNullValues?: true;
  value: MUMPFeature['properties'][keyof MUMPFeature['properties']];
}

const Row = ({ label, showNullValues, value }: RowProps) => {
  // if showNullValues is falsy and there's no value, don't show this row
  if (!showNullValues && !value) return null;

  // Show a chip for OCC status
  if (label === 'Status (OCC)') {
    let statusColor: 'gray' | 'green' | 'red' = 'gray' as const;
    if (value === 'active') {
      statusColor = 'green' as const;
    }
    if (value === 'abandoned') {
      statusColor = 'red' as const;
    }

    return (
      <Table.Row>
        <Table.Cell>{label}</Table.Cell>
        <Table.Cell>
          <Badge color={statusColor}>{value}</Badge>
        </Table.Cell>
      </Table.Row>
    );
  }

  return (
    <Table.Row>
      <Table.Cell>{label}</Table.Cell>
      <Table.Cell>{value ?? '(null'}</Table.Cell>
    </Table.Row>
  );
};

interface NearbyFeatureProps {
  feature: MUMPFeature;
}

const getIconForFeature = (feature: MUMPFeature) => {
  let icon = 'fg-point';
  if (feature.geometry.type === 'LineString' || feature.geometry.type === 'MultiLineString') {
    icon = 'fg-polyline-pt';
  } else if (feature.geometry.type === 'Polygon') {
    icon = 'fg-polygon-o';
  }
  return icon;
};

const NearbyFeatureBadge = ({ feature }: NearbyFeatureProps) => {
  const icon = getIconForFeature(feature);
  const badgeBackgroundRGBA = color(feature.properties.color_hex).lighten(0.7).string();
  const textColor = color(feature.properties.color_hex).darken(0.5).string();

  return (
    <Badge size="3" style={{ backgroundColor: badgeBackgroundRGBA }}>
      <i className={`${icon}`} style={{ color: textColor }} title={feature.geometry.type} />
      <a
        className="nearby-feature-button"
        data-feature-id={feature.properties.id}
        style={{ color: textColor }}
      >
        {feature.properties.id}
      </a>
    </Badge>
  );
};

interface FeaturePopupProps {
  feature: MUMPFeature;
  intersections?: MUMPFeature[];
}

/** This is the popup that appears when you click on a feature in the map (e.g.
 * a sewer line). Because leaflet can't render react, we have to render it to a
 * string using the featurePopupToString function below. There is some hackiness
 * here that allow the popup to populate a list of nearby features. */
export const FeaturePopup = ({ feature, intersections }: FeaturePopupProps) => {
  const icon = getIconForFeature(feature);
  const {
    accuracy_class,
    dataset_name,
    depth,
    description,
    feature_class,
    feature_class_name,
    id,
    owner_name,
    size,
    status,
    ticket_no,
    updated_at,
  } = feature.properties;

  const color = TICKET_VIEWER_LAYERS[feature_class]?.color;
  return (
    <Flex className="feature-popup" direction="column" gap="2">
      <Heading size="5">
        <Flex align="center" direction="row" gap="2">
          <Flex
            direction="column"
            justify="center"
            p="1"
            style={{ backgroundColor: color, borderRadius: 'var(--radius-2)' }}
          >
            <i
              className={`${icon}`}
              style={{ color: 'white', fontSize: 'var(--font-size-7)', lineHeight: '1em' }}
              title={feature.geometry.type}
            />
          </Flex>
          <Box>
            {owner_name} - {id}
          </Box>
        </Flex>
      </Heading>
      <Table.Root size="1" variant="surface">
        <Row label="Feature Class" value={feature_class_name} />
        <Row label="Dataset" value={dataset_name} />
        <Row label="Data Owner" value={owner_name} />
        <Row label="Status (OCC)" value={status} />
        <Row label="Ticket Number" value={ticket_no} />
        <Row label="Updated At" value={updated_at} />
        <Row label="Description" value={description} />
        <Row label="Accuracy" value={accuracy_class} />
        <Row label="Size" value={size} />
        <Row label="Depth" value={depth} />
      </Table.Root>
      {!!intersections?.length && (
        <Flex align="baseline" gap="1" wrap="wrap">
          <Badge color="gray" size="3">
            Nearby Features
          </Badge>
          {intersections?.map((f) => <NearbyFeatureBadge feature={f} key={f.properties.id} />)}
        </Flex>
      )}
    </Flex>
  );
};

export const featurePopupToString = (props: FeaturePopupProps) =>
  renderToString(<FeaturePopup {...props} />);
