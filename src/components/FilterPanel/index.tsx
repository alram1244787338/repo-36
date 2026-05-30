import React from 'react';
import { Card, Input, Select, Space, Button, Checkbox } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { FilterState, SampleStatus, AnnotationLabel } from '../../types';
import { getUniqueVersions, getUniqueDevices } from '../../utils';
import { CrashSample } from '../../types';

interface FilterPanelProps {
  filters: FilterState;
  samples: CrashSample[];
  onFilterChange: (filters: Partial<FilterState>) => void;
  onReset: () => void;
}

const statusOptions: { value: SampleStatus; label: string }[] = [
  { value: 'pending', label: '待标注' },
  { value: 'info_gap', label: '信息缺口' },
  { value: 'annotated', label: '已标注' },
  { value: 'confirmed', label: '已确认' },
  { value: 'archived', label: '已归档' },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  samples,
  onFilterChange,
  onReset,
}) => {
  const versions = getUniqueVersions(samples);
  const devices = getUniqueDevices(samples);

  return (
    <Card size="small" style={{ marginBottom: 16 }}>
      <Space wrap style={{ width: '100%' }} size="middle">
        <Input
          placeholder="搜索样本号、错误信息、堆栈..."
          prefix={<SearchOutlined />}
          value={filters.searchText}
          onChange={(e) => onFilterChange({ searchText: e.target.value })}
          style={{ width: 280 }}
          allowClear
        />
        
        <Select
          placeholder="版本"
          value={filters.version}
          onChange={(value) => onFilterChange({ version: value })}
          style={{ width: 140 }}
          allowClear
          options={versions.map(v => ({ value: v, label: v }))}
        />
        
        <Select
          placeholder="设备"
          value={filters.device}
          onChange={(value) => onFilterChange({ device: value })}
          style={{ width: 160 }}
          allowClear
          options={devices.map(d => ({ value: d, label: d }))}
        />
        
        <Select
          placeholder="状态"
          mode="multiple"
          value={filters.status}
          onChange={(value) => onFilterChange({ status: value })}
          style={{ width: 200 }}
          allowClear
          options={statusOptions}
        />

        <Checkbox
          checked={filters.hasConflict === true}
          onChange={(e) => onFilterChange({ hasConflict: e.target.checked ? true : undefined })}
        >
          存在冲突
        </Checkbox>

        <Button 
          icon={<ClearOutlined />} 
          onClick={onReset}
        >
          重置
        </Button>
      </Space>
    </Card>
  );
};

export default FilterPanel;
