import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, Col, Input, Row, Space, Statistic, Table, Typography, message } from 'antd';
import { CameraOutlined, QrcodeOutlined, ReloadOutlined, TeamOutlined, CheckCircleOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { Html5Qrcode } from 'html5-qrcode';
import * as gymApi from '../../api/gym';

const { Title, Text } = Typography;

const SCANNER_ELEMENT_ID = 'gym-checkin-qr-reader';
// The student's QR rotates every ~60s but re-renders the *same* token for a few
// seconds at a time — without a cooldown, one physical scan fires onScanSuccess
// many times per second and would spam duplicate check-in requests.
const RESCAN_COOLDOWN_MS = 5000;

export default function GymCheckIns() {
  const [token, setToken] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState(null);
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ active_members: 0, checked_in_today: 0, unique_members_today: 0 });
  const [loading, setLoading] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);

  const scannerRef = useRef(null);
  const lastScanRef = useRef({ token: '', at: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymApi.listGymCheckIns();
      setRows(res.data || []);
      setStats(
        res.stats || { active_members: 0, checked_in_today: 0, unique_members_today: 0 },
      );
    } catch (e) {
      message.error(e?.message || 'Không tải được check-in');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const verify = useCallback(
    async (tokenOverride) => {
      const value = (tokenOverride ?? token).trim();
      if (!value) return;
      setBusy(true);
      try {
        const res = await gymApi.verifyGymCheckIn({ token: value, note: note.trim() || undefined });
        setLast(res);
        setToken('');
        message.success(`Check-in OK — ${res.user_name || res.user_email || res.user_id}`);
        load();
      } catch (e) {
        message.error(e?.message || 'Mã không hợp lệ');
      } finally {
        setBusy(false);
      }
    },
    [token, note, load],
  );

  const handleScanned = useCallback(
    (decodedText) => {
      const now = Date.now();
      if (decodedText === lastScanRef.current.token && now - lastScanRef.current.at < RESCAN_COOLDOWN_MS) {
        return;
      }
      lastScanRef.current = { token: decodedText, at: now };
      void verify(decodedText);
    },
    [verify],
  );

  // Start/stop the camera as `cameraOn` toggles — Html5Qrcode owns the video
  // element directly, so it's managed imperatively outside React's render tree.
  useEffect(() => {
    if (!cameraOn) return;
    let cancelled = false;
    const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
    scannerRef.current = scanner;
    setCameraStarting(true);
    scanner
      .start(
        { facingMode: 'environment' },
        {
          fps: 8,
          qrbox: 260,
          // 720p gives jsQR enough pixels to decode the dense JWT QR (the original
          // ~480p default was too coarse) without the decode-per-frame cost of full
          // 1080p, which was heavy enough to visibly stutter the UI.
          videoConstraints: { width: { ideal: 1280 }, height: { ideal: 720 } },
          // Use the browser's native, hardware-accelerated barcode reader when
          // available (Chrome/Edge) instead of the pure-JS jsQR fallback — much
          // smoother, and it transparently falls back to jsQR where unsupported.
          experimentalFeatures: { useBarCodeDetectorIfSupported: true },
        },
        (decodedText) => handleScanned(decodedText),
        () => {}, // per-frame "no QR found" noise — nothing to do
      )
      .then(() => {
        if (cancelled) {
          scanner.stop().catch(() => {});
        }
      })
      .catch((err) => {
        message.error('Không mở được camera: ' + (err?.message || String(err)));
        setCameraOn(false);
      })
      .finally(() => setCameraStarting(false));

    return () => {
      cancelled = true;
      scanner
        .stop()
        .catch(() => {})
        .finally(() => scanner.clear());
      scannerRef.current = null;
    };
  }, [cameraOn, handleScanned]);

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            QR Check-in hội viên
          </Title>
          <Button icon={<ReloadOutlined />} onClick={load}>
            Làm mới
          </Button>
        </Space>
        <Text type="secondary">
          Học viên mở thẻ hội viên → QR xoay 60s. Bật camera để quét trực tiếp, hoặc dán token vào ô bên dưới nếu máy
          không có camera.
        </Text>

        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Hội viên đang hoạt động"
                value={stats.active_members}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Đã check-in hôm nay"
                value={stats.checked_in_today}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#da1f27' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Số hội viên đã đến hôm nay"
                value={stats.unique_members_today}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Space direction="vertical" style={{ width: '100%', maxWidth: 360 }}>
          <Button
            type={cameraOn ? 'default' : 'primary'}
            icon={<CameraOutlined />}
            loading={cameraStarting}
            onClick={() => setCameraOn((v) => !v)}
          >
            {cameraOn ? 'Tắt camera' : 'Bật camera quét'}
          </Button>
          <div
            id={SCANNER_ELEMENT_ID}
            style={{
              width: '100%',
              maxWidth: 320,
              display: cameraOn ? 'block' : 'none',
              borderRadius: 8,
              overflow: 'hidden',
            }}
          />
          {cameraOn ? <Text type="secondary">Đưa mã QR của học viên vào khung hình.</Text> : null}
        </Space>

        <Space.Compact style={{ width: '100%', maxWidth: 720 }}>
          <Input
            prefix={<QrcodeOutlined />}
            placeholder="Hoặc dán token từ QR học viên"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onPressEnter={() => void verify()}
          />
          <Input
            style={{ width: 180 }}
            placeholder="Ghi chú (tuỳ chọn)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button type="primary" loading={busy} onClick={() => void verify()}>
            Xác nhận
          </Button>
        </Space.Compact>
        {last ? (
          <Card size="small" type="inner" title="Lần quét vừa rồi">
            <Text>
              {last.user_name || last.user_email} · {last.plan_name || `membership #${last.membership_id}`} ·{' '}
              {dayjs(last.checked_in_at).format('DD/MM/YYYY HH:mm:ss')}
            </Text>
          </Card>
        ) : null}
        <Table
          size="small"
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={{ pageSize: 20 }}
          columns={[
            {
              title: 'Thời gian',
              dataIndex: 'checked_in_at',
              width: 160,
              render: (v) => dayjs(v).format('DD/MM/YYYY HH:mm'),
            },
            {
              title: 'Hội viên',
              render: (_, r) => r.user_name || r.user_email || `#${r.user_id}`,
            },
            { title: 'Gói / thẻ', dataIndex: 'plan_name', render: (v, r) => v || `#${r.membership_id}` },
            { title: 'Ghi chú', dataIndex: 'note', ellipsis: true, render: (v) => v || '—' },
          ]}
        />
      </Space>
    </Card>
  );
}
