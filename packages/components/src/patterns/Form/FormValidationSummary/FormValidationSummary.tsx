import { type ReactNode, useContext } from 'react';
import { FormContext } from '../FormContext';
import { FORM_ERROR_NAME } from '../helpers/keepFormErrors';
import { formatObjectKey } from '@helpers/formatting/formatObjectKey';
import {
  IressValidationSummary,
  type IressValidationSummaryProps,
} from '@/components/ValidationMessage';
import { IressAlert, type IressAlertProps } from '@/components/Alert';
import { styled } from '@/styled-system/jsx';
import { propagateTestid } from '@/helpers/utility/propagateTestid';

export type IressFormValidationSummaryProps = Omit<
  IressValidationSummaryProps,
  'messages'
> &
  Omit<
    IressAlertProps,
    'defaultDismissed' | 'dismissed' | 'onDismiss' | 'status'
  > & {
    /**
     * The content to use as the summary. If provided, this will override the default validation messages.
     * This is useful if you want to provide a custom summary message or if you want to
     * use a different validation mechanism that does not rely on the form context.
     */
    children?: ReactNode;
  };

// The whole form's errors (`root` or `FORM_ERROR_NAME`, with any sub-key) and
// an array's own errors (`contacts.root`) are named by the path before them.
const FORM_ERROR_PATH = new RegExp(`(^|\\.)(root|${FORM_ERROR_NAME})(\\..*)?$`);

const FocusableAlert = styled(
  'div',
  {
    base: {
      borderRadius: 'radius.system.form',
      focusable: 'true',
    },
  },
  {
    defaultProps: {
      role: 'alert',
      tabIndex: -1,
    },
  },
);

/**
 * Validation summary messages based on the form context from react-hook-form.
 *
 * @example
 * ```tsx
 * import { IressFormValidationSummary } from '@iress-oss/ids-components';
 *
 * <IressFormValidationSummary />
 * ```
 */
export const IressFormValidationSummary = ({
  actions,
  children,
  'data-testid': testId,
  footer,
  heading = <h3>There was a problem submitting this form</h3>,
  itemStyle,
  icon,
  srOnly,
  variant,
  role,
  'aria-live': ariaLive,
  ...restProps
}: IressFormValidationSummaryProps) => {
  const form = useContext(FormContext);

  if (!form) {
    throw new Error(
      'IressFormValidationSummary must be used within a IressForm',
    );
  }

  const errorMessages = Object.entries(form.errorMessages).filter(
    ([, error]) => !!error,
  );
  const formErrors = form.formErrors ?? [];
  // Form-level errors have no field to show them, so the summary is shown even
  // when it would otherwise be for screen readers only.
  const isSrOnly = srOnly && formErrors.length === 0;

  if ((errorMessages.length === 0 && formErrors.length === 0) || children) {
    return (
      <FocusableAlert
        data-testid={testId}
        srOnly={srOnly}
        ref={form.setFocusOnError}
        {...(role !== undefined && { role })}
        {...(ariaLive !== undefined && { 'aria-live': ariaLive })}
      >
        {children}
      </FocusableAlert>
    );
  }

  // TODO: Possibly move this logic to a resolver so we can access the original field reference
  // Resolvers are a big change to how the validation would work, as we would have to ask the consumers to use a schema to validate the form
  const validationSummaryMessages = errorMessages.map(([fieldName, error]) => {
    // Get the field id
    const fieldId = `${form?.id}__${fieldName}`;
    const fieldElement = document.getElementById(fieldId);

    // Get the field label
    const fieldLabelList = (fieldElement as HTMLInputElement)?.labels;
    const fieldLabels = Array.from(fieldLabelList ?? []);
    const fieldLegend = fieldElement
      ?.closest('fieldset')
      ?.querySelector('legend');

    const errorMessagePrefix = `${
      fieldLabels[0]?.dataset?.name ??
      fieldLegend?.dataset?.name ??
      formatObjectKey(fieldName)
    }: `;

    return {
      linkToTarget: fieldId,
      message: `${errorMessagePrefix}${error}`,
    };
  });

  // Errors for the whole form, or for fields the form does not render
  const formErrorMessages = formErrors.map(({ name, message }) => {
    const path = name.replace(FORM_ERROR_PATH, '');
    return {
      message: path
        ? `${formatObjectKey(path.replace(/\./g, ' '))}: ${message}`
        : message,
    };
  });

  return (
    <FocusableAlert
      ref={form.setFocusOnError}
      data-testid={testId}
      srOnly={isSrOnly}
      {...(role !== undefined && { role })}
      {...(ariaLive !== undefined && { 'aria-live': ariaLive })}
    >
      <IressAlert
        actions={actions}
        footer={footer}
        heading={heading}
        icon={icon}
        role="none"
        status="danger"
        variant={variant}
        multiLine
      >
        <IressValidationSummary
          {...restProps}
          data-testid={propagateTestid(testId, 'messages')}
          itemStyle={{
            'data-testid': propagateTestid(testId, 'error'),
            ...itemStyle,
          }}
          messages={[...validationSummaryMessages, ...formErrorMessages]}
        />
      </IressAlert>
    </FocusableAlert>
  );
};
IressFormValidationSummary.displayName = 'IressFormValidationSummary';
