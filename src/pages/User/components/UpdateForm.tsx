import {
  ModalForm,
  ProForm,
  ProFormSelect,
  ProFormText,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import type { UploadFile } from 'antd';
import { Divider } from 'antd';
import React from 'react';

export interface FormValueType extends Partial<API.UserInfo> {
  id?: string;
  first_name?: string;
  last_name?: string;
  /** New avatar picked in the modal; only a freshly chosen file carries `originFileObj`. */
  avatar_file?: UploadFile[];
}

export interface UpdateFormProps {
  onCancel: (flag?: boolean, formVals?: FormValueType) => void;
  onSubmit: (values: FormValueType) => Promise<void>;
  updateModalVisible: boolean;
  values: Partial<API.UserInfo>;
}

const UpdateForm: React.FC<UpdateFormProps> = (props) => (
  <ModalForm
    title="ویرایش کاربر"
    width={600}
    open={props.updateModalVisible}
    modalProps={{
      destroyOnClose: true,
      onCancel: () => props.onCancel(),
    }}
    initialValues={{
      id: props.values.id,
      username: props.values.username,
      first_name: props.values.first_name,
      last_name: props.values.last_name,
      email: props.values.email,
      job_position: props.values.job_position,
      user_type: props.values.user_type,
      avatar_file: props.values.avatar
        ? [
            {
              uid: '-1',
              name: 'avatar',
              status: 'done',
              url: props.values.avatar,
            },
          ]
        : [],
    }}
    onFinish={props.onSubmit}
    submitter={{
      searchConfig: {
        submitText: 'ذخیره',
        resetText: 'انصراف',
      },
    }}
  >
    <ProFormText name="id" hidden />

    <Divider orientation="right" plain>
      اطلاعات حساب
    </Divider>
    <ProFormText
      name="username"
      label="نام کاربری"
      width="xl"
      rules={[{ required: true, message: 'لطفاً نام کاربری را وارد کنید' }]}
      placeholder="نام کاربری را وارد کنید"
    />
    <ProFormSelect
      name="user_type"
      label="نوع کاربر"
      width="xl"
      tooltip="با تغییر از ادمین به کاربر، همه‌ی نقش‌های این کاربر حذف می‌شود."
      rules={[{ required: true, message: 'لطفاً نوع کاربر را انتخاب کنید' }]}
      options={[
        { label: 'ادمین', value: 'admin' },
        { label: 'کاربر', value: 'client' },
      ]}
    />
    <ProFormText
      name="email"
      label="ایمیل"
      width="xl"
      rules={[{ type: 'email', message: 'فرمت ایمیل صحیح نیست' }]}
      placeholder="ایمیل را وارد کنید"
    />

    <Divider orientation="right" plain>
      اطلاعات شخصی
    </Divider>
    <ProForm.Group>
      <ProFormText
        name="first_name"
        label="نام"
        width="sm"
        rules={[{ required: true, message: 'لطفاً نام را وارد کنید' }]}
        placeholder="نام"
      />
      <ProFormText
        name="last_name"
        label="نام خانوادگی"
        width="sm"
        rules={[{ required: true, message: 'لطفاً نام خانوادگی را وارد کنید' }]}
        placeholder="نام خانوادگی"
      />
    </ProForm.Group>
    <ProFormText
      name="job_position"
      label="سمت شغلی"
      width="xl"
      dependencies={['user_type']}
      rules={[
        ({ getFieldValue }) => ({
          required: getFieldValue('user_type') === 'client',
          message: 'برای کاربر از نوع "کاربر"، وارد کردن سمت شغلی الزامی است',
        }),
      ]}
      placeholder="سمت شغلی را وارد کنید"
    />
    <ProFormUploadButton
      name="avatar_file"
      label="تصویر پروفایل"
      max={1}
      title="انتخاب تصویر"
      accept="image/*"
      fieldProps={{ listType: 'picture-card', beforeUpload: () => false }}
    />
  </ModalForm>
);

export default UpdateForm;
