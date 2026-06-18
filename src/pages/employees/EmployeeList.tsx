import { useState, useMemo } from 'react';
import {
  Users, Search, Plus, Eye, Pencil, KeyRound, Building2, Shield,
  Calendar, X, UserPlus, ChevronDown,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select, { SelectOption } from '@/components/ui/Select';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { users } from '@/mocks/users';
import { departments } from '@/mocks/departments';
import { ROLE_LABELS, type UserRole, type UserStatus, type User } from '@/types';
import { cn } from '@/lib/utils';

interface EmployeeFormData {
  name: string;
  username: string;
  email: string;
  phone: string;
  departmentId: string;
  position: string;
  role: UserRole;
  joinDate: string;
}

const initialFormData: EmployeeFormData = {
  name: '',
  username: '',
  email: '',
  phone: '',
  departmentId: '',
  position: '',
  role: 'employee',
  joinDate: new Date().toISOString().split('T')[0],
};

export default function EmployeeList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [resetPwdModalOpen, setResetPwdModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData);
  const [editFormData, setEditFormData] = useState<EmployeeFormData>(initialFormData);
  const [employeeList, setEmployeeList] = useState<User[]>(users);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof EmployeeFormData, string>>>({});
  const [newPassword, setNewPassword] = useState('');

  const departmentOptions: SelectOption[] = [
    { value: '', label: '全部部门' },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ];

  const roleOptions: SelectOption[] = [
    { value: '', label: '全部角色' },
    { value: 'admin', label: '系统管理员' },
    { value: 'manager', label: '培训经理' },
    { value: 'employee', label: '普通员工' },
    { value: 'executive', label: '企业管理层' },
  ];

  const statusOptions: SelectOption[] = [
    { value: '', label: '全部状态' },
    { value: 'active', label: '在职' },
    { value: 'inactive', label: '离职' },
  ];

  const filteredEmployees = useMemo(() => {
    let data = employeeList;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      data = data.filter((u) =>
        u.name.toLowerCase().includes(term) ||
        u.username.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.phone?.includes(term) ||
        u.position.toLowerCase().includes(term)
      );
    }
    if (deptFilter) data = data.filter((u) => u.departmentId === deptFilter);
    if (roleFilter) data = data.filter((u) => u.role === roleFilter);
    if (statusFilter) data = data.filter((u) => u.status === statusFilter);
    return data;
  }, [employeeList, searchTerm, deptFilter, roleFilter, statusFilter]);

  const getDeptName = (id: string) => departments.find((d) => d.id === id)?.name || '-';
  const getStatusBadge = (status: UserStatus) => (
    status === 'active'
      ? <Badge variant="success" size="sm" dot>在职</Badge>
      : <Badge variant="danger" size="sm" dot>离职</Badge>
  );

  const validateForm = (data: EmployeeFormData): boolean => {
    const errors: Partial<Record<keyof EmployeeFormData, string>> = {};
    if (!data.name.trim()) errors.name = '请输入姓名';
    if (!data.username.trim()) errors.username = '请输入用户名';
    if (!data.email.trim()) errors.email = '请输入邮箱';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = '邮箱格式不正确';
    if (!data.phone.trim()) errors.phone = '请输入手机号';
    else if (!/^1\d{10}$/.test(data.phone)) errors.phone = '手机号格式不正确';
    if (!data.departmentId) errors.departmentId = '请选择部门';
    if (!data.position.trim()) errors.position = '请输入职位';
    if (!data.role) errors.role = '请选择角色';
    if (!data.joinDate) errors.joinDate = '请选择入职日期';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setAddModalOpen(true);
  };

  const handleAddSubmit = () => {
    if (!validateForm(formData)) return;
    const newUser: User = {
      id: `user-${Date.now()}`,
      ...formData,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setEmployeeList((prev) => [newUser, ...prev]);
    setAddModalOpen(false);
  };

  const handleOpenView = (user: User) => {
    setSelectedUser(user);
    setViewModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setEditFormData({
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone || '',
      departmentId: user.departmentId,
      position: user.position,
      role: user.role,
      joinDate: user.joinDate,
    });
    setFormErrors({});
    setEditModalOpen(true);
  };

  const handleEditSubmit = () => {
    if (!validateForm(editFormData) || !selectedUser) return;
    setEmployeeList((prev) =>
      prev.map((u) =>
        u.id === selectedUser.id
          ? { ...u, ...editFormData }
          : u
      )
    );
    setEditModalOpen(false);
  };

  const handleOpenResetPwd = (user: User) => {
    setSelectedUser(user);
    setNewPassword('');
    setResetPwdModalOpen(true);
  };

  const handleResetPwd = () => {
    if (!newPassword || newPassword.length < 6) {
      alert('密码长度至少6位');
      return;
    }
    alert(`已为 ${selectedUser?.name} 重置密码`);
    setResetPwdModalOpen(false);
  };

  const statsCards = [
    { title: '员工总数', value: employeeList.length, icon: <Users className="w-5 h-5" />, color: 'from-primary-500 to-primary-600' },
    { title: '在职人数', value: employeeList.filter((u) => u.status === 'active').length, icon: <Shield className="w-5 h-5" />, color: 'from-green-500 to-green-600' },
    { title: '部门数量', value: departments.length, icon: <Building2 className="w-5 h-5" />, color: 'from-sky-500 to-sky-600' },
    { title: '管理层', value: employeeList.filter((u) => ['admin', 'manager', 'executive'].includes(u.role)).length, icon: <Shield className="w-5 h-5" />, color: 'from-violet-500 to-violet-600' },
  ];

  return (
    <PageContainer
      title="员工管理"
      description="管理系统用户、员工信息与账号权限"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {statsCards.map((card, idx) => (
          <Card key={idx} hoverable className="overflow-hidden">
            <CardContent className="flex items-center gap-4">
              <div className={cn('w-12 h-12 rounded-xl text-white flex items-center justify-center shrink-0 bg-gradient-to-br', card.color)}>
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                <span className="text-2xl font-bold text-gray-900">{card.value}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-4">
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[240px] md:flex-none md:w-72">
              <Input
                placeholder="搜索姓名/工号/邮箱/电话/职位..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Select options={departmentOptions} value={deptFilter} onChange={(v) => setDeptFilter(v as string)} />
            </div>
            <div className="w-44">
              <Select options={roleOptions} value={roleFilter} onChange={(v) => setRoleFilter(v as string)} />
            </div>
            <div className="w-40">
              <Select options={statusOptions} value={statusFilter} onChange={(v) => setStatusFilter(v as string)} />
            </div>
            <div className="ml-auto">
              <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleOpenAdd}>
                添加员工
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="px-0 pb-0">
          <Table hoverable striped>
            <TableHeader>
              <TableRow>
                <TableHead>员工信息</TableHead>
                <TableHead>工号</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职位</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>入职日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={emp.name} size="md" src={emp.avatar} />
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900">{emp.name}</div>
                        <div className="text-xs text-gray-500 truncate max-w-[200px]">{emp.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-gray-600">{emp.username}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                      {getDeptName(emp.departmentId)}
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-700">{emp.position}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        emp.role === 'admin' ? 'danger' :
                        emp.role === 'manager' ? 'primary' :
                        emp.role === 'executive' ? 'warning' : 'default'
                      }
                      size="sm"
                    >
                      {ROLE_LABELS[emp.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {emp.joinDate}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(emp.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenView(emp)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(emp)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => handleOpenResetPwd(emp)}
                      >
                        <KeyRound className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)} size="lg">
        <ModalHeader onClose={() => setAddModalOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">添加新员工</h3>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Input
                label="姓名"
                placeholder="请输入姓名"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                error={formErrors.name}
              />
            </div>
            <div>
              <Input
                label="用户名（工号）"
                placeholder="请输入用户名"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                error={formErrors.username}
              />
            </div>
            <div>
              <Input
                label="邮箱"
                placeholder="请输入邮箱地址"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={formErrors.email}
              />
            </div>
            <div>
              <Input
                label="手机号"
                placeholder="请输入手机号"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                error={formErrors.phone}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">部门</label>
              <Select
                options={departments.map((d) => ({ value: d.id, label: d.name }))}
                value={formData.departmentId}
                onChange={(v) => setFormData({ ...formData, departmentId: v as string })}
                placeholder="请选择部门"
              />
              {formErrors.departmentId && (
                <p className="mt-1.5 text-sm text-red-600">{formErrors.departmentId}</p>
              )}
            </div>
            <div>
              <Input
                label="职位"
                placeholder="请输入职位"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                error={formErrors.position}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色</label>
              <Select
                options={[
                  { value: 'admin', label: '系统管理员' },
                  { value: 'manager', label: '培训经理' },
                  { value: 'employee', label: '普通员工' },
                  { value: 'executive', label: '企业管理层' },
                ]}
                value={formData.role}
                onChange={(v) => setFormData({ ...formData, role: v as UserRole })}
                placeholder="请选择角色"
              />
              {formErrors.role && (
                <p className="mt-1.5 text-sm text-red-600">{formErrors.role}</p>
              )}
            </div>
            <div>
              <Input
                type="date"
                label="入职日期"
                value={formData.joinDate}
                onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                error={formErrors.joinDate}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setAddModalOpen(false)}>取消</Button>
          <Button variant="primary" onClick={handleAddSubmit} leftIcon={<Plus className="w-4 h-4" />}>确认添加</Button>
        </ModalFooter>
      </Modal>

      <Modal open={viewModalOpen} onClose={() => setViewModalOpen(false)} size="lg">
        <ModalHeader onClose={() => setViewModalOpen(false)}>
          <div className="flex items-center gap-3">
            <Avatar name={selectedUser?.name || ''} size="lg" src={selectedUser?.avatar} />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{selectedUser?.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                {selectedUser && getStatusBadge(selectedUser.status)}
                <span className="text-sm text-gray-500">{selectedUser?.position}</span>
              </div>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          {selectedUser && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="用户名（工号）" value={selectedUser.username} />
                <InfoItem label="邮箱" value={selectedUser.email} />
                <InfoItem label="手机号" value={selectedUser.phone || '-'} />
                <InfoItem label="部门" value={getDeptName(selectedUser.departmentId)} />
                <InfoItem label="职位" value={selectedUser.position} />
                <InfoItem label="角色" value={ROLE_LABELS[selectedUser.role]} />
                <InfoItem label="入职日期" value={selectedUser.joinDate} />
                <InfoItem label="创建时间" value={new Date(selectedUser.createdAt).toLocaleDateString('zh-CN')} />
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setViewModalOpen(false)}>关闭</Button>
          <Button
            variant="primary"
            onClick={() => {
              setViewModalOpen(false);
              if (selectedUser) handleOpenEdit(selectedUser);
            }}
            leftIcon={<Pencil className="w-4 h-4" />}
          >
            编辑信息
          </Button>
        </ModalFooter>
      </Modal>

      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)} size="lg">
        <ModalHeader onClose={() => setEditModalOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <Pencil className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">编辑员工信息</h3>
              <p className="text-sm text-gray-500">{selectedUser?.name}</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Input
                label="姓名"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                error={formErrors.name}
              />
            </div>
            <div>
              <Input
                label="用户名（工号）"
                value={editFormData.username}
                onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                error={formErrors.username}
              />
            </div>
            <div>
              <Input
                label="邮箱"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                error={formErrors.email}
              />
            </div>
            <div>
              <Input
                label="手机号"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                error={formErrors.phone}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">部门</label>
              <Select
                options={departments.map((d) => ({ value: d.id, label: d.name }))}
                value={editFormData.departmentId}
                onChange={(v) => setEditFormData({ ...editFormData, departmentId: v as string })}
              />
              {formErrors.departmentId && (
                <p className="mt-1.5 text-sm text-red-600">{formErrors.departmentId}</p>
              )}
            </div>
            <div>
              <Input
                label="职位"
                value={editFormData.position}
                onChange={(e) => setEditFormData({ ...editFormData, position: e.target.value })}
                error={formErrors.position}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色</label>
              <Select
                options={[
                  { value: 'admin', label: '系统管理员' },
                  { value: 'manager', label: '培训经理' },
                  { value: 'employee', label: '普通员工' },
                  { value: 'executive', label: '企业管理层' },
                ]}
                value={editFormData.role}
                onChange={(v) => setEditFormData({ ...editFormData, role: v as UserRole })}
              />
              {formErrors.role && (
                <p className="mt-1.5 text-sm text-red-600">{formErrors.role}</p>
              )}
            </div>
            <div>
              <Input
                type="date"
                label="入职日期"
                value={editFormData.joinDate}
                onChange={(e) => setEditFormData({ ...editFormData, joinDate: e.target.value })}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setEditModalOpen(false)}>取消</Button>
          <Button variant="primary" onClick={handleEditSubmit}>保存修改</Button>
        </ModalFooter>
      </Modal>

      <Modal open={resetPwdModalOpen} onClose={() => setResetPwdModalOpen(false)}>
        <ModalHeader onClose={() => setResetPwdModalOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <KeyRound className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">重置密码</h3>
              <p className="text-sm text-gray-500">{selectedUser?.name}</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <Input
            type="text"
            label="新密码"
            placeholder="请输入新密码（至少6位）"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setResetPwdModalOpen(false)}>取消</Button>
          <Button variant="warning" onClick={handleResetPwd}>确认重置</Button>
        </ModalFooter>
      </Modal>
    </PageContainer>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}
