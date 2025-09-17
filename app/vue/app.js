import { createApp, reactive, ref } from './vue.js'
import cds from './cap.js'

const { GET, POST } = cds.connect.to ('/rest/catalog')
const $ = s => document.querySelector (s)

createApp ({ setup() {

  const stars = [ '☆☆☆☆☆', '★☆☆☆☆', '★★☆☆☆', '★★★☆☆', '★★★★☆', '★★★★★' ]
  const books = ref([]), details = ref()
  const order = reactive({ quantity:1 })
  const AddValue = reactive({ quantity:1 })

  return { books, details, order, stars, AddValue,


//   async fetch ($) {
//   const isNumber = $ && !isNaN($);

//   books.value = await GET `ListOfBooks?$expand=genre($select=name),currency($select=symbol)${
//     isNumber 
//       ? `&$filter=price eq ${$} or stock eq ${$}`
//       : $ 
//         ? `&$search=${$}`
//         : ''
//   }`
// }

async fetch ($) {
  if (!$) {
    books.value = await GET `ListOfBooks?$expand=genre($select=name),currency($select=symbol)`
    return
  }

  const isNumber = !isNaN($)

  // build filter across all fields
  const filter = [
    `contains(title,'${$}')`,
    `contains(author,'${$}')`,
    `genre/name eq '${$}'`
  ]

  if (isNumber) {
    filter.push(`price eq ${$}`)
    filter.push(`stock eq ${$}`)
  }

  books.value = await GET `ListOfBooks?$expand=genre($select=name),currency($select=symbol)&$filter=${filter.join(' or ')}`
}


,

    async inspect (index) {
      let b = details.value = books.value [index], ID = order.book = b.ID
      Object.assign (b, await GET `Books/${ID}?$select=descr,stock`)
      setTimeout (()=> $('form > input').focus(), 11) // focus input field after rendering
      order.succeeded = order.failed = undefined // reset messages displayed before
    },

    async submitOrder() {
      order.succeeded = order.failed = undefined // reset messages displayed before
      try {
        let { book, quantity } = order
        let { stock } = await POST (`submitOrder`, { book, quantity })
        order.succeeded = `Successfully ordered ${order.quantity} item(s).`
        details.value.stock = stock
      } catch (e) {
        order.failed = e.message
        throw e
      }
    },
    async AddStock() {
      AddValue.succeeded = AddValue.failed = undefined // reset messages displayed before
      try {
        // let lbook = order.book
        // AddValue.book = lbook
        let { book, quantity } = order
        quantity = AddValue.quantity
        let { stock } = await POST (`AddStock`, { book, quantity })
        AddValue.succeeded = `Successfully ordered ${AddValue.quantity} item(s).`
        details.value.stock = stock
      } catch (e) {
        AddValue.failed = e.message
        throw e
      }
    },
  }

}}) .mount('#app') .fetch() // initially fill list of books
$('#app > input').focus()
