import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/context/AppContext';

const fields = [
  { id: 'fullName', label: 'Full Name', placeholder: 'John Doe', type: 'text' },
  { id: 'email', label: 'Email for confirmation', placeholder: 'yourname@example.com', type: 'email' },
  { id: 'phone', label: 'Phone Number', placeholder: '555-555-5555', type: 'tel' },
  { id: 'address', label: 'Shipping Address', placeholder: '123 Main St', type: 'text' },
];

const ContactFields = () => {
  const { contactInfo, setContactInfo } = useAppContext();

  const handleChange = (key) => (event) => {
    const value = event.target.value;
    setContactInfo((prev) => ({ ...prev, [key]: value }));
  };

  const emailInvalid = contactInfo.email.trim() !== '' && !/.+@.+\..+/.test(contactInfo.email.trim());

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.id}>
          <Label htmlFor={field.id} className="mb-1 block text-gray-600">
            {field.label}
          </Label>
          <Input
            id={field.id}
            type={field.type}
            placeholder={field.placeholder}
            value={contactInfo[field.id]}
            onChange={handleChange(field.id)}
            required
          />
          {field.id === 'email' && emailInvalid && (
            <p className="mt-1 text-sm text-red-600">Please enter a valid email address.</p>
          )}
        </div>
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="city" className="mb-1 block text-gray-600">
            City
          </Label>
          <Input
            id="city"
            placeholder="Anytown"
            value={contactInfo.city}
            onChange={handleChange('city')}
            required
          />
        </div>
        <div>
          <Label htmlFor="state" className="mb-1 block text-gray-600">
            State
          </Label>
          <Input
            id="state"
            placeholder="State"
            value={contactInfo.state}
            onChange={handleChange('state')}
            required
          />
        </div>
      </div>
      <div>
        <Label htmlFor="zip" className="mb-1 block text-gray-600">
          ZIP Code
        </Label>
        <Input
          id="zip"
          placeholder="12345"
          value={contactInfo.zip}
          onChange={handleChange('zip')}
          required
        />
      </div>
    </div>
  );
};

export default ContactFields;
