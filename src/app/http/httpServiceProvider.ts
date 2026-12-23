import AuthService from '@/app/http/services/authService'
import EmployeeInvoiceService from '@/app/http/services/portal/employee/invoiceService'
import EmployeeInvoiceItemService from '@/app/http/services/portal/employee/invoiceItemService'
import EmployeeHealthPlanService from '@/app/http/services/portal/employee/healthPlanService'
import EmployeeDependentService from '@/app/http/services/portal/employee/dependentService'
import EmployeePaymentOrderService from '@/app/http/services/portal/employee/paymentOrderService'
import EmployeeReportService from '@/app/http/services/portal/employee/reportService'

const authService = new AuthService()
const employeeInvoiceService = new EmployeeInvoiceService()
const employeeInvoiceItemService = new EmployeeInvoiceItemService()
const employeeHealthPlanService = new EmployeeHealthPlanService()
const employeeDependentService = new EmployeeDependentService()
const employeePaymentOrderService = new EmployeePaymentOrderService()
const employeeReportService = new EmployeeReportService()

export {
  authService,
  employeeInvoiceService,
  employeeInvoiceItemService,
  employeeHealthPlanService,
  employeeDependentService,
  employeePaymentOrderService,
  employeeReportService,
}
