import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Descriptions,
  Drawer,
  Progress,
  Rate,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import { LeftOutlined, RightOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymApi from '../../api/gym';
import ContentViewLogModal from './ContentViewLogModal';

const { Title, Text } = Typography;

function dateFmt(v, fmt) {
  if (!v) return '—';
  const format = typeof fmt === 'string' ? fmt : 'DD/MM/YYYY HH:mm';
  return dayjs(v).format(format);
}

function statusTag(overview) {
  if (!overview) return null;
  if (overview.booking_paused) return <Tag color="red">Tạm dừng hoạt động</Tag>;
  if (!overview.accepting_new_clients) return <Tag color="orange">Tạm dừng nhận HV mới</Tag>;
  return <Tag color="green">Đang nhận học viên mới</Tag>;
}

function slotColor(status) {
  if (status === 'booked') return '#cf1322';
  if (status === 'blocked') return '#d48806';
  if (status === 'available') return '#389e0d';
  return '#d9d9d9';
}

function bookingStatusTag(status) {
  const map = {
    pending: { color: 'default', label: 'Chờ' },
    scheduled: { color: 'blue', label: 'Đã đặt' },
    awaiting_confirmation: { color: 'gold', label: 'Chờ xác nhận' },
    completed: { color: 'green', label: 'Hoàn thành' },
    cancelled: { color: 'red', label: 'Huỷ' },
    declined: { color: 'volcano', label: 'Từ chối' },
  };
  const m = map[status] || { color: 'default', label: status || '—' };
  return <Tag color={m.color}>{m.label}</Tag>;
}

function pkgStatusTag(status) {
  const map = {
    active: { color: 'green', label: 'Đang chạy' },
    pending: { color: 'gold', label: 'Chờ thanh toán' },
    expired: { color: 'default', label: 'Hết hạn' },
    canceled: { color: 'red', label: 'Đã hủy' },
  };
  const m = map[status] || { color: 'default', label: status || '—' };
  return <Tag color={m.color}>{m.label}</Tag>;
}

function completionPct(overview) {
  if (!overview) return 0;
  const done = Number(overview.completed || 0);
  const cancelled = Number(overview.cancelled || 0);
  const denom = done + cancelled;
  if (denom <= 0) return 0;
  return Math.round((done / denom) * 1000) / 10;
}

export default function TrainerOpsDrawer({ open, trainer, onClose }) {
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [quality, setQuality] = useState(null);
  const [funnel, setFunnel] = useState(null);
  const [viewLogContent, setViewLogContent] = useState(null);
  const [calendar, setCalendar] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]);
  const [clientsTotal, setClientsTotal] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [weekOffset, setWeekOffset] = useState(0);
  const [calMode, setCalMode] = useState('month'); // week | month
  const [clientStatus, setClientStatus] = useState('active');
  const [clientPage, setClientPage] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [bookingRange, setBookingRange] = useState('30'); // days

  const trainerId = trainer?.id;

  const rangeISO = useCallback((offsetDays, spanDays) => {
    const from = dayjs().startOf('day').add(offsetDays, 'day');
    const to = from.add(spanDays - 1, 'day').endOf('day');
    return { from: from.toISOString(), to: to.toISOString(), fromLabel: from, toLabel: to };
  }, []);

  const loadCore = useCallback(async () => {
    if (!trainerId) return;
    setLoading(true);
    const cal =
      calMode === 'month'
        ? (() => {
            const anchor = dayjs().startOf('month').add(weekOffset, 'month');
            return {
              from: anchor.startOf('day').toISOString(),
              to: anchor.endOf('month').endOf('day').toISOString(),
              fromLabel: anchor,
              toLabel: anchor.endOf('month'),
            };
          })()
        : rangeISO(weekOffset * 7, 7);
    const bookDays = Number(bookingRange) || 30;
    const book = rangeISO(-(bookDays - 1), bookDays);

    const settled = await Promise.allSettled([
      gymApi.getTrainerOpsOverview(trainerId),
      gymApi.getTrainerQuality(trainerId),
      gymApi.getTrainerContentFunnel(trainerId),
      gymApi.getTrainerCalendar(trainerId, { from: cal.from, to: cal.to }),
      gymApi.listTrainerBookings(trainerId, { from: book.from, to: book.to }),
      gymApi.listTrainerClients(trainerId, { page: clientPage, limit: 20, status: clientStatus }),
      gymApi.listTrainerReviews(trainerId, { page: reviewPage, limit: 20 }),
    ]);

    const val = (i, fallback) => (settled[i].status === 'fulfilled' ? settled[i].value : fallback);
    const failed = settled.filter((r) => r.status === 'rejected');
    if (failed.length === settled.length) {
      message.error(failed[0].reason?.message || 'Không tải được dữ liệu PT');
    } else if (failed.length) {
      message.warning(`Một số mục không tải được (${failed.length})`);
    }

    setOverview(val(0, null));
    setQuality(val(1, null));
    setFunnel(val(2, null));
    setCalendar(val(3, null));
    setBookings(val(4, { data: [] })?.data || []);
    const cl = val(5, { data: [], total: 0 });
    setClients(cl?.data || []);
    setClientsTotal(Number(cl?.total) || 0);
    const rv = val(6, { data: [], total: 0 });
    setReviews(rv?.data || []);
    setReviewsTotal(Number(rv?.total) || 0);
    setLoading(false);
  }, [trainerId, weekOffset, calMode, bookingRange, clientPage, clientStatus, reviewPage, rangeISO]);

  useEffect(() => {
    if (!open || !trainerId) return;
    loadCore();
  }, [open, trainerId, loadCore]);

  useEffect(() => {
    if (!open) {
      setWeekOffset(0);
      setClientStatus('active');
      setClientPage(1);
      setReviewPage(1);
      setBookingRange('30');
    }
  }, [open]);

  const hourLabels = useMemo(() => {
    if (!calendar?.days?.length) return [];
    const set = new Set();
    calendar.days.forEach((d) => (d.slots || []).forEach((s) => set.add(`${s.hour}:${String(s.minute).padStart(2, '0')}`)));
    return Array.from(set).sort((a, b) => {
      const [ah, am] = a.split(':').map(Number);
      const [bh, bm] = b.split(':').map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });
  }, [calendar]);

  const weekLabel = useMemo(() => {
    if (!calendar?.from || !calendar?.to) return '';
    return `${dayjs(calendar.from).format('DD/MM')} – ${dayjs(calendar.to).format('DD/MM/YYYY')}`;
  }, [calendar]);

  const pct = completionPct(overview);

  return (
    <Drawer
      width={1080}
      open={open}
      onClose={onClose}
      title={trainer ? `Theo dõi PT — ${trainer.display_name}` : 'Theo dõi PT'}
      extra={
        <Button icon={<ReloadOutlined />} onClick={loadCore} loading={loading}>
          Làm mới
        </Button>
      }
    >
      <Tabs
        defaultActiveKey="overview"
        items={[
          {
            key: 'overview',
            label: 'Tổng quan',
            children: (
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Space wrap>
                    {statusTag(overview)}
                    {overview?.status ? <Tag>{overview.status}</Tag> : null}
                  </Space>
                  {overview ? (
                    <Descriptions size="small" column={2} bordered style={{ marginTop: 12 }}>
                      <Descriptions.Item label="Học viên đang học">{overview.active_clients}</Descriptions.Item>
                      <Descriptions.Item label="Slot trống tuần này">{overview.available_slots_this_week}</Descriptions.Item>
                      <Descriptions.Item label="Tổng buổi">{overview.total_bookings}</Descriptions.Item>
                      <Descriptions.Item label="Hoàn thành">{overview.completed}</Descriptions.Item>
                      <Descriptions.Item label="Sắp tới / đang chờ">{overview.upcoming}</Descriptions.Item>
                      <Descriptions.Item label="Chờ xác nhận">{overview.awaiting_confirmation}</Descriptions.Item>
                      <Descriptions.Item label="Huỷ / từ chối">{overview.cancelled}</Descriptions.Item>
                      <Descriptions.Item label="Tỉ lệ hoàn thành">
                        <Space>
                          <Progress
                            type="circle"
                            percent={pct}
                            width={48}
                            format={(p) => `${p}%`}
                            strokeColor={pct >= 80 ? '#389e0d' : pct >= 50 ? '#d48806' : '#cf1322'}
                          />
                          <Text type="secondary">hoàn thành / (hoàn thành + huỷ)</Text>
                        </Space>
                      </Descriptions.Item>
                      <Descriptions.Item label="Nhận HV mới">
                        {overview.accepting_new_clients ? 'Có' : 'Không'}
                      </Descriptions.Item>
                      <Descriptions.Item label="Tạm dừng lịch">{overview.booking_paused ? 'Có' : 'Không'}</Descriptions.Item>
                    </Descriptions>
                  ) : (
                    <Text type="secondary">Chưa có dữ liệu tổng quan</Text>
                  )}
                </div>

                {quality ? (
                  <div>
                    <Title level={5} style={{ marginTop: 0 }}>
                      Chất lượng nhanh
                    </Title>
                    <Descriptions size="small" column={2} bordered>
                      <Descriptions.Item label="Đánh giá">
                        <Space>
                          <Rate disabled allowHalf value={Number(quality.rating || 0)} style={{ fontSize: 14 }} />
                          <Text>
                            {Number(quality.rating || 0).toFixed(1)} ({quality.reviews} đánh giá)
                          </Text>
                        </Space>
                      </Descriptions.Item>
                      <Descriptions.Item label="Buổi hoàn thành">{quality.completed_sessions}</Descriptions.Item>
                      <Descriptions.Item label="Tỉ lệ huỷ">
                        {Number(quality.cancellation_rate || 0).toFixed(1)}%
                      </Descriptions.Item>
                      <Descriptions.Item label="No-show">
                        {quality.no_show_count ?? 0} ({Number(quality.no_show_rate || 0).toFixed(1)}%)
                      </Descriptions.Item>
                      <Descriptions.Item label="Giữ chân HV">
                        {Number(quality.client_retention || 0).toFixed(1)}% ({quality.active_clients}/
                        {quality.total_clients_ever} từng học)
                      </Descriptions.Item>
                    </Descriptions>
                  </div>
                ) : null}
              </Space>
            ),
          },
          {
            key: 'clients',
            label: `Học viên (${overview?.active_clients ?? clientsTotal})`,
            children: (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Space wrap>
                  <Text type="secondary">Lọc trạng thái gói</Text>
                  <Select
                    value={clientStatus}
                    style={{ width: 160 }}
                    onChange={(v) => {
                      setClientPage(1);
                      setClientStatus(v);
                    }}
                    options={[
                      { value: 'active', label: 'Đang chạy' },
                      { value: 'all', label: 'Tất cả' },
                      { value: 'pending', label: 'Chờ thanh toán' },
                      { value: 'expired', label: 'Hết hạn' },
                      { value: 'canceled', label: 'Đã hủy' },
                    ]}
                  />
                </Space>
                <Table
                  size="small"
                  rowKey="user_pt_package_id"
                  loading={loading}
                  dataSource={clients}
                  pagination={{
                    current: clientPage,
                    pageSize: 20,
                    total: clientsTotal,
                    onChange: setClientPage,
                    showSizeChanger: false,
                  }}
                  columns={[
                    {
                      title: 'Học viên',
                      render: (_, r) => (
                        <div>
                          <div>{r.user_name || '—'}</div>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {r.user_email || `user #${r.user_id}`}
                          </Text>
                        </div>
                      ),
                    },
                    { title: 'Gói', dataIndex: 'package_title', ellipsis: true },
                    {
                      title: 'Bắt đầu',
                      dataIndex: 'joined_at',
                      width: 110,
                      render: (v) => dayjs(v).format('DD/MM/YYYY'),
                    },
                    {
                      title: 'Buổi',
                      width: 90,
                      render: (_, r) => `${r.session_used}/${r.session_total}`,
                    },
                    {
                      title: 'Trạng thái',
                      dataIndex: 'status',
                      width: 120,
                      render: pkgStatusTag,
                    },
                  ]}
                />
              </Space>
            ),
          },
          {
            key: 'calendar',
            label: 'Lịch',
            children: (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space wrap>
                    <Button.Group>
                      <Button
                        type={calMode === 'week' ? 'primary' : 'default'}
                        onClick={() => {
                          setCalMode('week');
                          setWeekOffset(0);
                        }}
                      >
                        Tuần
                      </Button>
                      <Button
                        type={calMode === 'month' ? 'primary' : 'default'}
                        onClick={() => {
                          setCalMode('month');
                          setWeekOffset(0);
                        }}
                      >
                        Tháng
                      </Button>
                    </Button.Group>
                    <Button icon={<LeftOutlined />} onClick={() => setWeekOffset((w) => w - 1)} />
                    <Button onClick={() => setWeekOffset(0)}>
                      {calMode === 'month' ? 'Tháng này' : 'Tuần này'}
                    </Button>
                    <Button icon={<RightOutlined />} onClick={() => setWeekOffset((w) => w + 1)} />
                  </Space>
                  <Text strong>{weekLabel || '—'}</Text>
                </Space>
                {calendar?.days?.length ? (
                  <>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ borderCollapse: 'collapse', minWidth: 720, width: '100%' }}>
                        <thead>
                          <tr>
                            <th style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid #f0f0f0' }}>Giờ</th>
                            {calendar.days.map((d) => (
                              <th key={d.date} style={{ padding: 6, borderBottom: '1px solid #f0f0f0', fontWeight: 600 }}>
                                {dayjs(d.date).format('dd DD/MM')}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {hourLabels.map((label) => {
                            const [h, m] = label.split(':').map(Number);
                            return (
                              <tr key={label}>
                                <td style={{ padding: 4, fontSize: 12, color: '#666' }}>{label}</td>
                                {calendar.days.map((d) => {
                                  const slot = (d.slots || []).find((s) => s.hour === h && s.minute === m);
                                  const status = slot?.status || 'empty';
                                  const offer = slot?.offer;
                                  const tip = offer
                                    ? `${offer.student_name || offer.student_email || `HV #${offer.student_user_id}`} · ${offer.status}`
                                    : slot?.label || status;
                                  return (
                                    <td key={`${d.date}-${label}`} style={{ padding: 3 }}>
                                      <Tooltip title={tip}>
                                        <div
                                          style={{
                                            height: 22,
                                            borderRadius: 4,
                                            background: slotColor(status),
                                            opacity: status === 'empty' ? 0.25 : 0.9,
                                            color: '#fff',
                                            fontSize: 10,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '0 4px',
                                            overflow: 'hidden',
                                            whiteSpace: 'nowrap',
                                          }}
                                        >
                                          {status === 'booked'
                                            ? offer?.student_name?.split(' ').pop() || '●'
                                            : status === 'blocked'
                                              ? '✕'
                                              : status === 'available'
                                                ? '·'
                                                : ''}
                                        </div>
                                      </Tooltip>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Xanh = trống · Đỏ = đã book · Cam = PT đóng · Di chuột để xem học viên
                    </Text>
                  </>
                ) : (
                  <Text type="secondary">Không có slot trong tuần này (PT chưa mở lịch hoặc tạm dừng).</Text>
                )}
              </Space>
            ),
          },
          {
            key: 'bookings',
            label: `Buổi tập (${bookings.length})`,
            children: (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Space wrap>
                  <Text type="secondary">Khoảng thời gian</Text>
                  <Select
                    value={bookingRange}
                    style={{ width: 160 }}
                    onChange={setBookingRange}
                    options={[
                      { value: '7', label: '7 ngày gần đây' },
                      { value: '14', label: '14 ngày' },
                      { value: '30', label: '30 ngày' },
                      { value: '90', label: '90 ngày' },
                    ]}
                  />
                </Space>
                <Table
                  size="small"
                  rowKey="id"
                  loading={loading}
                  dataSource={bookings}
                  pagination={{ pageSize: 15, showSizeChanger: false }}
                  columns={[
                    {
                      title: 'Thời gian',
                      dataIndex: 'starts_at',
                      width: 150,
                      render: (v) => dateFmt(v),
                    },
                    {
                      title: 'Học viên',
                      render: (_, r) => r.student_name || r.student_email || `#${r.student_user_id}`,
                    },
                    {
                      title: 'Trạng thái',
                      dataIndex: 'status',
                      width: 130,
                      render: bookingStatusTag,
                    },
                    {
                      title: 'Buổi #',
                      dataIndex: 'session_index',
                      width: 70,
                      render: (v) => v || '—',
                    },
                    {
                      title: 'Cách đặt',
                      dataIndex: 'booked_via_slot',
                      width: 90,
                      render: (v) => (v ? <Tag color="blue">Slot</Tag> : <Tag>Chat</Tag>),
                    },
                    {
                      title: 'Gói',
                      dataIndex: 'user_pt_package_id',
                      width: 80,
                      render: (v) => `#${v}`,
                    },
                  ]}
                />
              </Space>
            ),
          },
          {
            key: 'quality',
            label: `Đánh giá (${quality?.reviews ?? 0})`,
            children: (
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                {quality ? (
                  <Descriptions size="small" column={2} bordered>
                    <Descriptions.Item label="Điểm trung bình">
                      <Space>
                        <Rate disabled allowHalf value={Number(quality.rating || 0)} />
                        <Text strong>{Number(quality.rating || 0).toFixed(1)} / 5</Text>
                      </Space>
                    </Descriptions.Item>
                    <Descriptions.Item label="Số đánh giá">{quality.reviews}</Descriptions.Item>
                    <Descriptions.Item label="Buổi hoàn thành">{quality.completed_sessions}</Descriptions.Item>
                    <Descriptions.Item label="Tỉ lệ huỷ">
                      {Number(quality.cancellation_rate || 0).toFixed(1)}%
                    </Descriptions.Item>
                    <Descriptions.Item label="No-show">
                      {quality.no_show_count ?? 0} buổi · {Number(quality.no_show_rate || 0).toFixed(1)}%
                    </Descriptions.Item>
                    <Descriptions.Item label="Giữ chân học viên">
                      {Number(quality.client_retention || 0).toFixed(1)}% — {quality.active_clients} đang học /{' '}
                      {quality.total_clients_ever} từng học
                    </Descriptions.Item>
                  </Descriptions>
                ) : null}
                <div>
                  <Title level={5}>Đánh giá gần đây</Title>
                  <Table
                    size="small"
                    rowKey="id"
                    loading={loading}
                    dataSource={reviews}
                    pagination={{
                      current: reviewPage,
                      pageSize: 20,
                      total: reviewsTotal,
                      onChange: setReviewPage,
                      showSizeChanger: false,
                    }}
                    columns={[
                      {
                        title: 'Sao',
                        dataIndex: 'rating',
                        width: 140,
                        render: (v) => <Rate disabled value={v} style={{ fontSize: 12 }} />,
                      },
                      {
                        title: 'Học viên',
                        render: (_, r) => r.student_name || r.student_email || `#${r.student_user_id}`,
                      },
                      { title: 'Nhận xét', dataIndex: 'comment', ellipsis: true, render: (v) => v || '—' },
                      {
                        title: 'Ngày',
                        dataIndex: 'created_at',
                        width: 130,
                        render: (v) => dateFmt(v, 'DD/MM/YYYY'),
                      },
                    ]}
                  />
                </div>
              </Space>
            ),
          },
          {
            key: 'funnel',
            label: 'Phễu nội dung',
            children: funnel ? (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Descriptions size="small" column={2} bordered>
                  <Descriptions.Item label="Bài viết">{funnel.articles}</Descriptions.Item>
                  <Descriptions.Item label="Buổi tập (workout)">{funnel.workouts}</Descriptions.Item>
                  <Descriptions.Item label="Giáo án">{funnel.routines}</Descriptions.Item>
                  <Descriptions.Item label="Thực đơn">{funnel.meal_plans}</Descriptions.Item>
                  <Descriptions.Item label="Lượt xem">{funnel.total_views}</Descriptions.Item>
                  <Descriptions.Item label="Lượt thích">{funnel.total_likes}</Descriptions.Item>
                  <Descriptions.Item label="Lượt lưu">{funnel.total_saves}</Descriptions.Item>
                  <Descriptions.Item label="Vào hồ sơ PT">{funnel.profile_visits}</Descriptions.Item>
                  <Descriptions.Item label="Đặt lịch từ nội dung" span={2}>
                    {funnel.bookings_from_content}
                  </Descriptions.Item>
                </Descriptions>
                <Table
                  size="small"
                  rowKey={(r) => `${r.content_type}-${r.content_id}`}
                  pagination={{ pageSize: 10 }}
                  dataSource={funnel.items || []}
                  columns={[
                    {
                      title: 'Loại',
                      dataIndex: 'content_type',
                      width: 110,
                      render: (v) =>
                        ({
                          article: 'Bài viết',
                          workout: 'Workout',
                          routine: 'Giáo án',
                          meal_plan: 'Thực đơn',
                        }[v] || v),
                    },
                    { title: 'Tiêu đề', dataIndex: 'title', ellipsis: true },
                    {
                      title: 'Xem',
                      dataIndex: 'views',
                      width: 130,
                      render: (v, r) =>
                        r.content_type === 'routine' ? (
                          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => setViewLogContent(r)}>
                            {v} · Xem nhật ký
                          </Button>
                        ) : (
                          v
                        ),
                    },
                    { title: 'Thích', dataIndex: 'likes', width: 70 },
                    { title: 'Lưu', dataIndex: 'saves', width: 70 },
                    { title: 'Hồ sơ', dataIndex: 'profile_visits', width: 80 },
                    { title: 'Đặt lịch', dataIndex: 'bookings_generated', width: 90 },
                  ]}
                />
              </Space>
            ) : (
              <Text type="secondary">Chưa có dữ liệu phễu nội dung</Text>
            ),
          },
        ]}
      />
      {viewLogContent ? (
        <ContentViewLogModal
          key={viewLogContent.content_id}
          trainerId={trainerId}
          content={viewLogContent}
          onClose={() => setViewLogContent(null)}
        />
      ) : null}
    </Drawer>
  );
}
