import { Text, View } from 'react-native';

import { borderRadius, theme } from '@constants/theme';

export type GstBusinessInfoData = {
  gstNumber: string;
  businessName: string;
  registeredAddress: string;
  state: string;
  status?: string;
  tradeName?: string | null;
  businessType?: string | null;
  taxpayerType?: string | null;
  registrationStatus?: string | null;
  registrationDate?: string | null;
};

type GstBusinessInfoProps = {
  data: GstBusinessInfoData;
};

function DetailRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  if (!value?.trim()) return null;
  return (
    <View style={{ marginBottom: last ? 0 : 12 }}>
      <Text
        style={{
          fontSize: 10,
          fontWeight: '700',
          color: theme.textMuted,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
          marginBottom: 3,
        }}>
        {label}
      </Text>
      <Text style={{ fontSize: 14, fontWeight: '600', color: theme.textPrimary, lineHeight: 20 }}>
        {value}
      </Text>
    </View>
  );
}

export function GstBusinessInfo({ data }: GstBusinessInfoProps) {
  const rows: { label: string; value: string }[] = [
    { label: 'GSTIN', value: data.gstNumber },
    { label: 'Legal Name', value: data.businessName },
    { label: 'Trade Name', value: data.tradeName ?? '' },
    { label: 'Business Type', value: data.businessType ?? '' },
    {
      label: 'Registration Status',
      value: data.registrationStatus ?? data.status ?? 'Verified',
    },
    { label: 'Registered Address', value: data.registeredAddress },
    { label: 'State', value: data.state },
    { label: 'Registration Date', value: data.registrationDate ?? '' },
  ].filter((row) => Boolean(row.value?.trim()));

  return (
    <View
      style={{
        borderRadius: borderRadius.xl,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.bgMain,
        paddingHorizontal: 14,
        paddingVertical: 14,
      }}>
      {rows.map((row, index) => (
        <DetailRow
          key={row.label}
          label={row.label}
          value={row.value}
          last={index === rows.length - 1}
        />
      ))}
    </View>
  );
}
