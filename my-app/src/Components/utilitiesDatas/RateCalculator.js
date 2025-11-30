import { useState } from "react";
import { Form, Input, Select, Button, Radio, Table, message, Card, Row, Col, Alert } from "antd";

const { Option } = Select;

export default function RateCalculator() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [rates, setRates] = useState([]);
  const [apiError, setApiError] = useState(null);

  const onFinish = async (values) => {
    setLoading(true);
    setApiError(null);
    setRates([]);

    try {
      // Prepare the request payload exactly as per API documentation
      const payload = {
        source_pincode: values.source_pincode,
        destination_pincode: values.destination_pincode,
        express_type: values.express_type.toLowerCase(),
        cod_amount: values.cod_amount.toString(),
        payment_mode: values.payment_mode,
        invoice_amount: values.invoice_amount.toString(),
        courier_type: values.courier_type, // 0=priority, 1=courier selection
        shipment_width: [values.shipment_width.toString()],
        shipment_height: [values.shipment_height.toString()],
        shipment_length: [values.shipment_length.toString()],
        shipment_weight: [values.shipment_weight.toString()]
      };

      console.log("Sending payload to API:", payload);

      // Use the correct API route - adjust the path based on your folder structure
      const response = await fetch('/api/parcelx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.responsemsg || `HTTP error! status: ${response.status}`);
      }

      if (responseData.status && responseData.data) {
        // Transform API response to table format
        const transformedRates = responseData.data.map((rate, index) => ({
          key: index.toString(),
          courier: rate.courier_name,
          rate: `₹ ${rate.total_amount?.toFixed(2) || '0.00'}`,
          baseWeight: `${rate.base_weight || '0'} kg`,
          charges: `₹ ${rate.charges_total?.toFixed(2) || '0.00'}`,
          gst: `₹ ${rate.gst_amount?.toFixed(2) || '0.00'}`,
          courierCode: rate.courier_code || 'N/A',
        }));
        setRates(transformedRates);
        message.success(`Found ${transformedRates.length} courier options!`);
      } else {
        throw new Error(responseData.responsemsg || 'No rates available for this route');
      }
    } catch (error) {
      console.error('Rate calculation error:', error);
      setApiError(error.message);
      message.error(error.message || 'Failed to calculate shipping rates');
      setRates([]);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Courier Partner',
      dataIndex: 'courier',
      key: 'courier',
      render: (text) => <span className="font-semibold">{text}</span>,
    },
    {
      title: 'Courier Code',
      dataIndex: 'courierCode',
      key: 'courierCode',
    },
    {
      title: 'Base Weight',
      dataIndex: 'baseWeight',
      key: 'baseWeight',
    },
    {
      title: 'Shipping Charges',
      dataIndex: 'charges',
      key: 'charges',
    },
    {
      title: 'GST Amount',
      dataIndex: 'gst',
      key: 'gst',
    },
    {
      title: 'Total Amount',
      dataIndex: 'rate',
      key: 'rate',
      render: (text) => <span className="font-bold text-green-900 text-lg">{text}</span>,
    },
  ];

  const resetForm = () => {
    form.resetFields();
    setRates([]);
    setApiError(null);
  };

  return (
    <div className="p-6">
      {apiError && (
        <Alert
          message="API Error"
          description={apiError}
          type="error"
          showIcon
          closable
          onClose={() => setApiError(null)}
          className="mb-4"
        />
      )}

      <Card
        title="Shipping Rate Calculator"
        className="shadow-lg"
        extra={
          <Button onClick={resetForm} disabled={loading}>
            Reset Form
          </Button>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            express_type: "surface",
            payment_mode: "Prepaid",
            courier_type: "1",
            cod_amount: "0",
            invoice_amount: "2",
            shipment_weight: "1",
            shipment_length: "1",
            shipment_width: "1",
            shipment_height: "1",
          }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Source Pincode *"
                name="source_pincode"
                rules={[
                  { required: true, message: 'Please enter source pincode' },
                  { pattern: /^\d{6}$/, message: 'Please enter valid 6-digit pincode' }
                ]}
              >
                <Input placeholder="110019" maxLength={6} className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Destination Pincode *"
                name="destination_pincode"
                rules={[
                  { required: true, message: 'Please enter destination pincode' },
                  { pattern: /^\d{6}$/, message: 'Please enter valid 6-digit pincode' }
                ]}
              >
                <Input placeholder="212663" maxLength={6} className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Express Type *"
                name="express_type"
                rules={[{ required: true, message: 'Please select express type' }]}
              >
                <Select className="w-full">
                  <Option value="surface">Surface</Option>
                  <Option value="air">Air</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Payment Mode *"
                name="payment_mode"
                rules={[{ required: true, message: 'Please select payment mode' }]}
              >
                <Select className="w-full">
                  <Option value="Prepaid">Prepaid</Option>
                  <Option value="COD">COD</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="COD Amount (₹) *"
                name="cod_amount"
                rules={[{ required: true, message: 'Please enter COD amount' }]}
              >
                <Input type="number" placeholder="0" min="0" className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Invoice Amount (₹) *"
                name="invoice_amount"
                rules={[{ required: true, message: 'Please enter invoice amount' }]}
              >
                <Input type="number" placeholder="2" min="0" step="0.01" className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Courier Type *"
                name="courier_type"
                rules={[{ required: true, message: 'Please select courier type' }]}
              >
                <Radio.Group className="w-full">
                  <Radio value="0">Priority</Radio>
                  <Radio value="1">Courier Selection</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Weight (KG) *"
                name="shipment_weight"
                rules={[{ required: true, message: 'Please enter weight' }]}
              >
                <Input type="number" placeholder="17" min="0" step="0.01" className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Length (cm) *"
                name="shipment_length"
                rules={[{ required: true, message: 'Please enter length' }]}
              >
                <Input type="number" placeholder="1" min="0" step="0.01" className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Width (cm) *"
                name="shipment_width"
                rules={[{ required: true, message: 'Please enter width' }]}
              >
                <Input type="number" placeholder="1.4" min="0" step="0.01" className="w-full" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Height (cm) *"
                name="shipment_height"
                rules={[{ required: true, message: 'Please enter height' }]}
              >
                <Input type="number" placeholder="1" min="0" step="0.01" className="w-full" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item className="mt-6 text-center">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="bg-green-900 hover:bg-green-800 border-none"
              size="large"
              style={{ minWidth: '200px', height: '45px' }}
            >
              {loading ? 'Calculating Rates...' : 'Calculate Shipping Rates'}
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {rates.length > 0 && (
        <Card title={`Available Courier Options (${rates.length})`} className="mt-6 shadow-lg">
          <Table
            dataSource={rates}
            columns={columns}
            pagination={false}
            scroll={{ x: 800 }}
            className="mt-4"
          />
        </Card>
      )}
    </div>
  );
}