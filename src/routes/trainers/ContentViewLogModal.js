import React, { useEffect, useState } from 'react';
import { Modal, Table, Tag, Tooltip, Typography, message } from 'antd';
import dayjs from 'dayjs';
import * as gymApi from '../../api/gym';

const { Text } = Typography;
const PAGE_SIZE = 20;

function timeFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm:ss') : '—';
}

function durationFmt(total) {
  const s = Number(total) || 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h && `${h} giờ`, m && `${m} phút`, `${s % 60} giây`].filter(Boolean).join(' ');
}

function deviceLabel(ua) {
  if (!ua) return '—';
  const os =
    [
      [/iPhone|iPad/, 'iOS'],
      [/Android/, 'Android'],
      [/Windows/, 'Windows'],
      [/Mac OS X/, 'macOS'],
      [/Linux/, 'Linux'],
    ].find(([re]) => re.test(ua))?.[1] || 'Khác';
  const browser = [
    [/Edg/, 'Edge'],
    [/OPR/, 'Opera'],
    [/Firefox|FxiOS/, 'Firefox'],
    [/Chrome|CriOS/, 'Chrome'],
    [/Safari/, 'Safari'],
  ].find(([re]) => re.test(ua))?.[1];
  return browser ? `${os} · ${browser}` : os;
}

// content: { content_type, content_id, title } | null
export default function ContentViewLogModal({ trainerId, content, onClose }) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const contentType = content?.content_type;
  const contentId = content?.content_id;

  useEffect(() => {
    if (!trainerId || !contentId) return undefined;
    let stale = false;
    setLoading(true);
    gymApi
      .listTrainerContentViews(trainerId, { content_type: contentType, content_id: contentId, page, limit: PAGE_SIZE })
      .then((res) => {
        if (stale) return;
        setRows(res.data || []);
        setTotal(Number(res.total) || 0);
      })
      .catch((e) => {
        if (!stale) message.error(e.message || 'Không tải được nhật ký lượt xem');
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });
    return () => {
      stale = true;
    };
  }, [trainerId, contentType, contentId, page]);

  return (
    <Modal
      open={Boolean(content)}
      onCancel={onClose}
      footer={null}
      width={900}
      title={`Nhật ký lượt xem — ${content?.title || ''}`}
    >
      <Table
        size="small"
        rowKey="id"
        loading={loading}
        dataSource={rows}
        scroll={{ x: 760 }}
        locale={{ emptyText: 'Chưa có lượt xem nào được ghi nhật ký' }}
        pagination={{ current: page, pageSize: PAGE_SIZE, total, onChange: setPage, showSizeChanger: false }}
        columns={[
          {
            title: 'Người xem',
            key: 'viewer',
            render: (_, r) =>
              r.viewer_user_id ? (
                <>
                  <div>{r.viewer_name || r.viewer_email || `Tài khoản #${r.viewer_user_id}`}</div>
                  {r.viewer_name && r.viewer_email ? <Text type="secondary">{r.viewer_email}</Text> : null}
                </>
              ) : (
                <>
                  <Tag>Khách</Tag>
                  {r.visitor_id ? (
                    <Tooltip title="Mã trình duyệt: cùng mã là cùng một trình duyệt">
                      <Text type="secondary">#{r.visitor_id.slice(0, 8)}</Text>
                    </Tooltip>
                  ) : null}
                </>
              ),
          },
          {
            title: 'Thiết bị',
            dataIndex: 'user_agent',
            width: 150,
            render: (v) => (
              <Tooltip title={v}>
                <span>{deviceLabel(v)}</span>
              </Tooltip>
            ),
          },
          { title: 'Giờ vào', dataIndex: 'viewed_at', width: 160, render: timeFmt },
          {
            title: 'Giờ rời đi',
            dataIndex: 'left_at',
            width: 160,
            render: (v) => (v ? timeFmt(v) : <Text type="secondary">Chưa ghi nhận</Text>),
          },
          {
            title: 'Thời gian xem',
            dataIndex: 'duration_seconds',
            width: 130,
            render: (v, r) => (r.left_at ? durationFmt(v) : '—'),
          },
        ]}
      />
      <Text type="secondary">
        Nhật ký chỉ có từ khi bật tính năng, nên có thể ít hơn tổng lượt xem.
      </Text>
    </Modal>
  );
}
