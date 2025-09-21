import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const AddToCartButton = ({ 
  onClick, 
  className, 
  fullWidth = false, 
  size = 'default',
  disabled = false 
}) => {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      size={size}
      className={cn(
        'flex items-center gap-2 bg-primary-blue hover:bg-primary-blue-dark',
        fullWidth && 'w-full',
        className
      )}
    >
      <i className="fa-solid fa-plus" aria-hidden="true" />
      Add
    </Button>
  );
};

export default AddToCartButton;