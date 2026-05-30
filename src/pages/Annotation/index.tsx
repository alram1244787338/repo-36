import React, { useState } from 'react';
import { Layout, Row, Col, Card, Typography, Space, Button, Empty, Drawer } from 'antd';
import { EditOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { useSamples, useClusters, useSampleFilter, useSelection } from '../../stores';
import { SampleCard, FilterPanel, BatchAnnotationModal, ConflictAlert } from '../../components';
import { AnnotationPanel } from '../../features/annotation/AnnotationPanel';
import { CrashSample, ConflictFlag } from '../../types';
import { storageService } from '../../services/storage';

const { Title } = Typography;

export const AnnotationPage: React.FC = () => {
  const { samples, refresh } = useSamples();
  const { clusters } = useClusters();
  const { filters, updateFilters, resetFilters, filteredSamples } = useSampleFilter(samples);
  const { selectedIds, selectedCount, toggleSelection, selectAll, clearSelection, isSelected } = useSelection();
  
  const [selectedSample, setSelectedSample] = useState<CrashSample | null>(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [sampleConflicts, setSampleConflicts] = useState<ConflictFlag[]>([]);

  const handleSampleClick = (sample: CrashSample) => {
    setSelectedSample(sample);
    const conflicts = storageService.getConflictsBySampleId(sample.id);
    setSampleConflicts(conflicts);
  };

  const handleResolveConflict = (conflictId: string) => {
    storageService.resolveConflict(conflictId);
    if (selectedSample) {
      const conflicts = storageService.getConflictsBySampleId(selectedSample.id);
      setSampleConflicts(conflicts);
    }
  };

  const handleBatchAnnotationSuccess = () => {
    refresh();
    clearSelection();
  };

  const handleSelectAll = () => {
    if (selectedCount === filteredSamples.length) {
      clearSelection();
    } else {
      selectAll(filteredSamples.map(s => s.id));
    }
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <EditOutlined /> 样本标注
      </Title>

      <Row gutter={16}>
        <Col xs={24} xl={14}>
          <Card
            title={
              <Space>
                <UnorderedListOutlined />
                待标注队列
                <Button 
                  size="small"
                  onClick={handleSelectAll}
                >
                  {selectedCount === filteredSamples.length ? '取消全选' : '全选'}
                </Button>
              </Space>
            }
            extra={
              <Space>
                <Button 
                  type="primary"
                  disabled={selectedCount === 0}
                  onClick={() => setShowBatchModal(true)}
                >
                  批量标注 ({selectedCount})
                </Button>
              </Space>
            }
          >
            <FilterPanel
              filters={filters}
              samples={samples}
              onFilterChange={updateFilters}
              onReset={resetFilters}
            />

            {filteredSamples.length === 0 ? (
              <Empty description="暂无待标注样本" />
            ) : (
              <div style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}>
                {filteredSamples.map(sample => {
                  const conflicts = storageService.getConflictsBySampleId(sample.id);
                  return (
                    <SampleCard
                      key={sample.id}
                      sample={sample}
                      conflicts={conflicts}
                      selected={isSelected(sample.id)}
                      onSelect={toggleSelection}
                      onClick={handleSampleClick}
                      showCheckbox
                    />
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} xl={10}>
          {selectedSample ? (
            <Card>
              <ConflictAlert
                conflicts={sampleConflicts}
                onResolve={handleResolveConflict}
                onViewDetails={(sampleId) => {
                  const sample = samples.find(s => s.id === sampleId);
                  if (sample) handleSampleClick(sample);
                }}
              />
              <AnnotationPanel
                sample={selectedSample}
                clusters={clusters}
                onUpdate={() => {
                  refresh();
                  if (selectedSample) {
                    const updated = samples.find(s => s.id === selectedSample.id);
                    if (updated) setSelectedSample(updated);
                  }
                }}
              />
            </Card>
          ) : (
            <Card>
              <Empty description="点击左侧样本进行标注" />
            </Card>
          )}
        </Col>
      </Row>

      <BatchAnnotationModal
        open={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        selectedSampleIds={Array.from(selectedIds)}
        onSuccess={handleBatchAnnotationSuccess}
      />
    </div>
  );
};

export default AnnotationPage;
