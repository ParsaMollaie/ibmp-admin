import RichTextEditor from '@/components/RichTextEditor';
import { getCategoryTree } from '@/services/category';
import { createNews } from '@/services/news';
import { PlusOutlined } from '@ant-design/icons';
import {
  ModalForm,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-components';
import type { UploadFile } from 'antd';
import { Form, message, TreeSelect, Upload } from 'antd';
import React, { useEffect, useState } from 'react';

interface CreateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// Articles may only use a root category or a direct child of one (backend enforces it too).
const buildTreeSelectOptions = (
  items: API.CategoryTreeItem[],
  depth = 0,
): {
  title: string;
  value: string;
  key: string;
  disabled: boolean;
  children?: any[];
}[] => {
  return items.map((item) => ({
    title: item.title,
    value: item.id,
    key: item.id,
    disabled: depth > 1,
    children:
      item.children && item.children.length > 0
        ? buildTreeSelectOptions(item.children, depth + 1)
        : undefined,
  }));
};

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const CreateForm: React.FC<CreateFormProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [form] = Form.useForm();

  const [imageList, setImageList] = useState<UploadFile[]>([]);
  const [portraitImageList, setPortraitImageList] = useState<UploadFile[]>([]);
  const [previewImageList, setPreviewImageList] = useState<UploadFile[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<
    { title: string; value: string; key: string; children?: any[] }[]
  >([]);

  useEffect(() => {
    getCategoryTree().then((res) => {
      setCategoryOptions(buildTreeSelectOptions(res.data || []));
    });
  }, []);

  const resetFormState = () => {
    form.resetFields();
    setImageList([]);
    setPortraitImageList([]);
    setPreviewImageList([]);
  };

  const handleOpenChange = (visible: boolean) => {
    if (!visible) {
      resetFormState();
    }
    onOpenChange(visible);
  };

  const handleSubmit = async (values: any) => {
    // Validate that all images are uploaded
    if (imageList.length === 0 || !imageList[0].originFileObj) {
      message.error('تصویر اصلی الزامی است');
      return;
    }
    if (portraitImageList.length === 0 || !portraitImageList[0].originFileObj) {
      message.error('تصویر عمودی الزامی است');
      return;
    }
    if (previewImageList.length === 0 || !previewImageList[0].originFileObj) {
      message.error('تصویر پیش‌نمایش الزامی است');
      return;
    }

    const hide = message.loading('در حال ایجاد...');

    try {
      // Convert all images to base64
      const imageBase64 = await fileToBase64(imageList[0].originFileObj);
      const portraitImageBase64 = await fileToBase64(
        portraitImageList[0].originFileObj,
      );
      const previewImageBase64 = await fileToBase64(
        previewImageList[0].originFileObj,
      );

      const payload: API.NewsPayload = {
        title: values.title,
        content: values.content,
        summary: values.summary,
        image: imageBase64,
        portrait_image: portraitImageBase64,
        preview_image: previewImageBase64,
        alt_image: values.alt_image || '',
        meta_title: values.meta_title || null,
        meta_description: values.meta_description || null,
        meta_keywords: values.meta_keywords || null,
        author_id: null,
        status: values.status,
        category_ids: values.category_ids || [],
      };

      const res = await createNews(payload);
      hide();

      if (res.success) {
        message.success('خبر با موفقیت ایجاد شد');
        resetFormState();
        onSuccess();
      } else {
        message.error(res.message || 'خطا در ایجاد خبر');
      }
    } catch (error) {
      hide();
      message.error('خطا در ایجاد خبر');
      console.error(error);
    }
  };

  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>آپلود</div>
    </div>
  );

  return (
    <ModalForm
      title="افزودن خبر جدید"
      form={form}
      open={open}
      onOpenChange={handleOpenChange}
      onFinish={handleSubmit}
      modalProps={{
        destroyOnClose: true,
        maskClosable: false,
        width: 700,
      }}
    >
      <ProFormText
        name="title"
        label="عنوان"
        placeholder="عنوان خبر را وارد کنید"
        rules={[{ required: true, message: 'عنوان الزامی است' }]}
      />

      <Form.Item
        name="summary"
        label="خلاصه"
        rules={[{ required: true, message: 'خلاصه الزامی است' }]}
      >
        <RichTextEditor placeholder="خلاصه خبر را وارد کنید" />
      </Form.Item>

      <Form.Item
        name="content"
        label="محتوا"
        rules={[{ required: true, message: 'محتوا الزامی است' }]}
      >
        <RichTextEditor
          placeholder="محتوای کامل خبر را وارد کنید"
          editorHeight={450}
        />
      </Form.Item>

      <Form.Item name="category_ids" label="دسته‌بندی">
        <TreeSelect
          treeData={categoryOptions}
          multiple
          showSearch
          treeNodeFilterProp="title"
          placeholder="انتخاب دسته‌بندی (چند انتخابی)"
          style={{ width: '100%' }}
          maxTagCount="responsive"
        />
      </Form.Item>

      <ProFormSelect
        name="status"
        label="وضعیت"
        placeholder="وضعیت را انتخاب کنید"
        rules={[{ required: true, message: 'انتخاب وضعیت الزامی است' }]}
        options={[
          { label: 'فعال', value: 'active' },
          { label: 'غیرفعال', value: 'inactive' },
        ]}
      />

      <ProFormText
        name="alt_image"
        label="متن جایگزین تصویر (Alt)"
        placeholder="توضیح تصویر برای SEO"
      />

      <ProFormText
        name="meta_title"
        label="متا عنوان (Meta Title)"
        placeholder="عنوان سئو این خبر"
        tooltip="در صورت خالی بودن از عنوان خبر استفاده می‌شود"
        rules={[
          { max: 60, message: 'متا عنوان نباید بیشتر از ۶۰ کاراکتر باشد' },
        ]}
      />

      <ProFormTextArea
        name="meta_description"
        label="متا توضیحات (Meta Description)"
        placeholder="توضیحات سئو این خبر"
        rules={[
          { max: 160, message: 'متا توضیحات نباید بیشتر از ۱۶۰ کاراکتر باشد' },
        ]}
      />

      <ProFormText
        name="meta_keywords"
        label="متا کلمات کلیدی (Meta Keywords)"
        placeholder="کلمه اول, کلمه دوم, ..."
        tooltip="کلمات کلیدی مرتبط را با کاما از هم جدا کنید"
        rules={[
          {
            max: 255,
            message: 'متا کلمات کلیدی نباید بیشتر از ۲۵۵ کاراکتر باشد',
          },
        ]}
      />

      <Form.Item
        label="تصویر اصلی"
        required
        tooltip="تصویر اصلی خبر که در صفحه خبر نمایش داده می‌شود"
      >
        <Upload
          listType="picture-card"
          fileList={imageList}
          onChange={({ fileList }) => setImageList(fileList)}
          beforeUpload={() => false}
          maxCount={1}
          accept="image/*"
        >
          {imageList.length >= 1 ? null : uploadButton}
        </Upload>
      </Form.Item>

      <Form.Item
        label="تصویر عمودی"
        required
        tooltip="تصویر عمودی برای نمایش در موبایل"
      >
        <Upload
          listType="picture-card"
          fileList={portraitImageList}
          onChange={({ fileList }) => setPortraitImageList(fileList)}
          beforeUpload={() => false}
          maxCount={1}
          accept="image/*"
        >
          {portraitImageList.length >= 1 ? null : uploadButton}
        </Upload>
      </Form.Item>

      <Form.Item
        label="تصویر پیش‌نمایش"
        required
        tooltip="تصویر کوچک برای لیست مقالات"
      >
        <Upload
          listType="picture-card"
          fileList={previewImageList}
          onChange={({ fileList }) => setPreviewImageList(fileList)}
          beforeUpload={() => false}
          maxCount={1}
          accept="image/*"
        >
          {previewImageList.length >= 1 ? null : uploadButton}
        </Upload>
      </Form.Item>
    </ModalForm>
  );
};

export default CreateForm;
