import React from 'react';
import { DatePicker, Segmented, Space } from 'antd';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const PRESET_OPTIONS = [
  { label: 'Hôm nay', value: 'today' },
  { label: 'Tuần này', value: 'week' },
  { label: 'Tháng này', value: 'month' },
  { label: 'Tùy chỉnh', value: 'custom' },
];

/** Returns a [start, end] dayjs pair (inclusive) for a quick-filter preset key. */
export function presetToRange(preset) {
  const now = dayjs();
  switch (preset) {
    case 'today':
      return [now.startOf('day'), now.endOf('day')];
    case 'week':
      return [now.startOf('week'), now.endOf('week')];
    case 'month':
      return [now.startOf('month'), now.endOf('month')];
    default:
      return null;
  }
}

/**
 * Shared "date range + quick filter" bar for admin money screens — Hôm nay /
 * Tuần này / Tháng này / Tùy chỉnh, all driving the same [from, to] range.
 */
export default function DateRangeFilter({ preset, range, onChange }) {
  const handlePreset = (value) => {
    if (value === 'custom') {
      onChange(value, range || presetToRange('today'));
      return;
    }
    onChange(value, presetToRange(value));
  };

  return (
    <Space wrap>
      <Segmented value={preset} onChange={handlePreset} options={PRESET_OPTIONS} />
      {preset === 'custom' ? (
        <RangePicker
          value={range}
          format="DD/MM/YYYY"
          allowClear={false}
          onChange={(val) => onChange('custom', val)}
        />
      ) : null}
    </Space>
  );
}

/** Hook pairing a preset key with its resolved [from, to] dayjs range, plus
 * ready-to-send `YYYY-MM-DD` strings for API calls. */
export function useDateRangeFilter(defaultPreset = 'today') {
  const [preset, setPreset] = React.useState(defaultPreset);
  const [range, setRange] = React.useState(() => presetToRange(defaultPreset));

  const onChange = (nextPreset, nextRange) => {
    setPreset(nextPreset);
    setRange(nextRange);
  };

  const from = range?.[0] ? range[0].format('YYYY-MM-DD') : undefined;
  const to = range?.[1] ? range[1].format('YYYY-MM-DD') : undefined;

  return { preset, range, onChange, from, to };
}
