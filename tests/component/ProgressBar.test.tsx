import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnnotationProgressBar } from '../../src/components/ProgressBar';

describe('AnnotationProgressBar Component', () => {
  it('should render with correct props', () => {
    render(
      <AnnotationProgressBar 
        total={100}
        annotated={50}
        confirmed={30}
      />
    );
    
    expect(screen.getByText('标注进度')).toBeDefined();
    expect(screen.getByText('80%')).toBeDefined();
  });

  it('should show empty state when total is 0', () => {
    render(
      <AnnotationProgressBar 
        total={0}
        annotated={0}
        confirmed={0}
      />
    );
    
    expect(screen.getByText('暂无数据')).toBeDefined();
  });

  it('should display all labels when showLabels is true', () => {
    render(
      <AnnotationProgressBar 
        total={100}
        annotated={40}
        confirmed={20}
        infoGap={10}
        showLabels={true}
      />
    );
    
    expect(screen.getByText('已标注: 40')).toBeDefined();
    expect(screen.getByText('已确认: 20')).toBeDefined();
    expect(screen.getByText('信息缺口: 10')).toBeDefined();
  });
});
