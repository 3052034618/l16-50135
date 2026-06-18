import type { Department } from '@/types';

export const departments: Department[] = [
  {
    id: 'dept-001',
    name: '技术部',
    employeeCount: 8,
    managerId: 'user-002',
    description: '负责公司产品研发、系统维护和技术支持工作',
  },
  {
    id: 'dept-002',
    name: '市场部',
    employeeCount: 4,
    managerId: 'user-003',
    description: '负责品牌推广、市场活动策划和客户关系维护',
  },
  {
    id: 'dept-003',
    name: '人力资源部',
    employeeCount: 3,
    managerId: 'user-004',
    description: '负责招聘、培训、绩效考核和员工关系管理',
  },
  {
    id: 'dept-004',
    name: '财务部',
    employeeCount: 3,
    managerId: 'user-005',
    description: '负责财务管理、会计核算、成本控制和税务筹划',
  },
  {
    id: 'dept-005',
    name: '运营部',
    employeeCount: 4,
    managerId: 'user-006',
    description: '负责日常运营管理、流程优化和跨部门协调',
  },
  {
    id: 'dept-006',
    name: '销售部',
    employeeCount: 5,
    managerId: 'user-007',
    description: '负责产品销售、客户开发和销售目标达成',
  },
];
