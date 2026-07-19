import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Image, Input, Modal, Select, Space, Switch, Table, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as articlesApi from '../../api/articles';
import * as categoriesApi from '../../api/categories';
import { createTableChangeHandler } from '../../utils/tablePagination';
import ArticleForm from './ArticleForm';
import logoTrongCon from '../../assets/img/logo-trongcon.png';

const { Title, Link } = Typography;
const DEFAULT_IMAGE = logoTrongCon;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function Articles() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [togglingFeatured, setTogglingFeatured] = useState({});

  useEffect(() => {
    categoriesApi
      .listCategories({ page: 1, limit: 500, order_by: 'name', order_dir: 'ASC' })
      .then((res) => {
        const cats = res.data || [];
        setCategoryOptions(cats.map((c) => ({ value: c.id, label: c.name })));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearchQ(keyword.trim()), 300);
    return () => clearTimeout(t);
  }, [keyword]);

  const featuredParam =
    featuredFilter === 'true' ? true : featuredFilter === 'false' ? false : undefined;

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await articlesApi.listArticles({
        page,
        limit,
        order_by: orderBy,
        order_dir: orderDir,
        q: searchQ,
        featured: featuredParam,
        category_id: categoryFilter || undefined,
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load articles');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir, searchQ, featuredParam, categoryFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchQ, featuredFilter, categoryFilter]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRecord(null);
  };

  const onDeleteSelected = () => {
    const ids = selectedRowKeys;
    Modal.confirm({
      title: 'Delete selected articles?',
      content: `Selected: ${ids.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => articlesApi.deleteArticle(id)));
          message.success('Deleted');
          setSelectedRowKeys([]);
          fetchList();
        } catch (e) {
          message.error(e?.message || 'Delete failed');
        }
      },
    });
  };

  const onToggleFeatured = async (record, checked) => {
    setTogglingFeatured((s) => ({ ...s, [record.id]: true }));
    try {
      await articlesApi.updateArticle(record.id, { featured: checked });
      if ((featuredFilter === 'true' && !checked) || (featuredFilter === 'false' && checked)) {
        setRows((prev) => prev.filter((r) => r.id !== record.id));
        setTotal((t) => Math.max(0, t - 1));
      } else {
        setRows((prev) => prev.map((r) => (r.id === record.id ? { ...r, featured: checked } : r)));
      }
      message.success(checked ? 'Marked as featured' : 'Removed from featured');
    } catch (e) {
      message.error(e?.message || 'Update failed');
    } finally {
      setTogglingFeatured((s) => {
        const next = { ...s };
        delete next[record.id];
        return next;
      });
    }
  };

  const columns = [
    {
      title: 'Thumb',
      dataIndex: 'thumbnail',
      width: 72,
      render: (url) => {
        const src = url || DEFAULT_IMAGE;
        return <Image src={src} alt="" width={48} height={48} style={{ objectFit: 'cover' }} />;
      },
    },
    {
      title: 'Title',
      dataIndex: 'title',
      ellipsis: true,
      render: (text, record) => (
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEdit(record);
          }}
        >
          {text}
        </Link>
      ),
    },
    {
      title: 'Featured',
      dataIndex: 'featured',
      width: 88,
      render: (v, record) => (
        <Switch
          checked={Boolean(v)}
          loading={Boolean(togglingFeatured[record.id])}
          onClick={(_, e) => e.stopPropagation()}
          onChange={(checked) => onToggleFeatured(record, checked)}
        />
      ),
    },
    {
      title: 'Sub title',
      dataIndex: 'subtitle',
      ellipsis: true,
      width: 160,
      render: (v) => v || '—',
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      ellipsis: true,
      width: 160,
      render: (v) => v || '—',
    },
    { title: 'Author', dataIndex: 'user_email', width: 160, ellipsis: true },
    { title: 'Category', dataIndex: 'category_name', width: 140, ellipsis: true },
    { title: 'Updated', dataIndex: 'updated_at', width: 140, render: dateFmt },
    {
      title: 'ID',
      dataIndex: 'id',
      width: 56,
      sorter: true,
      sortDirections: ['descend', 'ascend', 'descend'],
      sortOrder: orderBy === 'id' ? (orderDir === 'ASC' ? 'ascend' : 'descend') : null,
    },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Articles
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New article
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={onDeleteSelected}
            >
              Delete
            </Button>
          </Space>
        </Space>

        <Space wrap>
          <Input.Search
            allowClear
            placeholder="Search by title, subtitle, or slug…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onSearch={(v) => setKeyword(v)}
            style={{ width: 320 }}
          />
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="All categories"
            style={{ width: 200 }}
            value={categoryFilter || undefined}
            onChange={(v) => setCategoryFilter(v || '')}
            options={categoryOptions}
          />
          <Select
            style={{ width: 150 }}
            value={featuredFilter}
            onChange={(v) => setFeaturedFilter(v)}
            options={[
              { value: '', label: 'All featured' },
              { value: 'true', label: 'Featured only' },
              { value: 'false', label: 'Not featured' },
            ]}
          />
        </Space>

        <Table
          size="small"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          scroll={{ x: 900 }}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          onChange={createTableChangeHandler({ setPage, setLimit, setOrderBy, setOrderDir })}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
          }}
        />
      </Space>

      <ArticleForm open={formOpen} record={editingRecord} onClose={closeForm} onSaved={fetchList} />
    </Card>
  );
}
