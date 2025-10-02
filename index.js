const contenedorProductos = document.getElementById('contenedor_productos')
const contenedorCarrito = document.getElementById('contenedor_carrito')
const contenedor = document.querySelector('.main')
const cantidadProductos = document.querySelector('.numero_total')
const contenedorTotal = document.querySelector('.box_content_condirm')
const totalCompra = document.querySelector('.total_compra')
const totalCompraConfirmar = document.querySelector('.total_compra_confirmar')
const contenedorConfirmar = document.getElementById('contenedor_confirmar')

let productos = []
let carrito = []
let idProducto
let contadores = {}

const obtenerDatos = async () => {
    try{
        const response = await fetch('data.json')
        const datos = await response.json()
        productos.push(...datos)
        mostrarProductos()
        mostrarCarrito()
    }catch(e){
        console.log('Error al obtener los datos', e)
    }
}

const mostrarProductos = () => {
    productos.forEach((item) => {
        const imagen = item.image.desktop
        const plantilla = `
            <div class="box_product" data-id="${item.id}">
          <div class="box_imagen_product">
            <img src="${imagen}" class="imagen">
            <div class="box_actions">
              <button type="button" class="action_cart cart_agregar" data-action="agregarProducto">
                <span><img src="icon-add-to-cart.svg"></span>
                <span>Add to Cart</span>
              </button>

               <div class="action_cart cart">
                <button type="button" class="action" data-action="disminuir">-</button>
                <span class="numero">1</span>
                <button type="button" class="action" data-action="aumentar">+</button>
               </div>                
            </div>
          </div>

          <div class="box_detalles">
            <h2 class="title_detalles">${item.name}</h2>
            <h2 class="producto">${item.category}</h2>
            <h2 class="precio">${formatoMoneda.format(item.price)}</h2>
          </div>
        </div>
        `
        contenedorProductos.insertAdjacentHTML('beforeend', plantilla)
    })
}

const agregarProductoCarrito = (id) => {
    const producto = productos.find(item => item.id === parseInt(id))
    const productoExiste = carrito.find(item => item.id === parseInt(id))

    const imagen = producto.image.desktop

    if(productoExiste){
        alert('producto ya existe')
    }else{
        const productoCarrito = {
            id: producto.id,
            imagen: imagen,
            nombre: producto.name,
            cantidad: 1,
            precio: producto.price,
            total: producto.price * 1
        }
        carrito.push(productoCarrito)
    }
    mostrarCarrito()
    caluclarTotal()
    
    if(!contadores[idProducto]){
        contadores[idProducto] = 0
    }

    contadores[idProducto]++  
}
const mostrarCarrito = () => {
    contenedorCarrito.innerHTML = ''
    carrito.forEach((item) => {
        const plantilla = `
            <div class="grupo_producto" data-id="${item.id}">
              <div class="box_grupo">
                <span class="title_prod_cart">${item.nombre}</span>
                <div class="box_precio">
                  <span class="cantidad">${item.cantidad}x</span><span class="precio_cart">${formatoMoneda.format(item.precio)}</span>
                  <span class="precio_cart prec">${formatoMoneda.format(item.total)}</span>
                </div>
              </div>

              <button type="button" class="close" data-action="eliminar"><img src="assets/images/icon-remove-item.svg"></button>
            </div>
        `

        contenedorCarrito.insertAdjacentHTML('beforeend', plantilla)
    })
    mensajeCarrito()
}

const mostrar = (modo, id) => {
    const producto = document.querySelector(`.box_product[data-id="${id}"]`)
    const cartAgregar = producto.querySelector('.cart_agregar')
    const actions = producto.querySelector('.cart')
    const numero = producto.querySelector('.numero')

    if(modo === 'mostrar'){
        cartAgregar.style.display = 'none'
        actions.style.display = 'flex'
        actions.style.border = 'none'
    }else if(modo === 'ocultar'){
       cartAgregar.style.display = 'flex'
        actions.style.display = 'none'
        numero.textContent = 1
        contadores[id] = 0
    }
}

const actualizarDatos = (modo, id, elemento, boton) => {
    let numero

    if(elemento){
         numero = elemento.querySelector('.numero')
    }

    let idProductoCarrito
    if(boton){
        const productoCarrito = boton.closest('.grupo_producto')
        if(productoCarrito){
            idProductoCarrito = productoCarrito.dataset.id
        }
    }

    if(contadores[id] === undefined) contadores[id] = 0

    if(modo === 'aumenta'){
        contadores[id]++
    }else if(modo === 'disminuye' && contadores[id] > 1){
        contadores[id]--
    }else if(modo === 'eliminarProducto'){
        eliminarProducto(idProductoCarrito)
    }
    if(numero) {
        numero.textContent = contadores[id]
        actualizarPrecio(idProducto)
    }
    cantidadProductosCarrito()
    mostrarCarrito()
    caluclarTotal()
    mensajeCarrito()
}

const actualizarPrecio = (id) => {
    const producto = productos.findIndex(item => item.id === parseInt(id))
    const producCarrito = carrito.find(item => item.id === parseInt(id))

    if(producto !== -1){
        const precioUnitario = producCarrito.precio
        const cantidad = contadores[id]
        const subtotal = precioUnitario * cantidad
        producCarrito.cantidad = cantidad
        producCarrito.total = subtotal
    }
}

const eliminarProducto = (id) => {
    const indexCarrito = carrito.findIndex(item => item.id === parseInt(id))
    
    if(indexCarrito !== -1){
        carrito.splice(indexCarrito, 1)
        const elemento = document.querySelector(`.grupo_producto[data-id="${id}"]`)
        if(elemento){
            elemento.remove()
        }
    }
    mostrar('ocultar', id)
}

const caluclarTotal = () => {
    let total = 0

    for(let i = 0; i < carrito.length; i++){
        total += carrito[i].total
    }
    contenedorTotal.style.display = 'block'
    totalCompra.textContent = `${formatoMoneda.format(total)}`
    totalCompraConfirmar.textContent = `${formatoMoneda.format(total)}`
    return total
}

const mostrarProductoConfirmar = () => {
    contenedorConfirmar.innerHTML = ''
    carrito.forEach((item) => {
        const plantilla =`
            <div class="item">
        <img src="${item.imagen}" alt="Classic Tiramisu">
        <div class="item-info">
          <p>${item.nombre}</p>
          <span>${item.cantidad}x @ ${formatoMoneda.format(item.precio)}</span>
        </div>
        <div class="price">${formatoMoneda.format(item.total)}</div>
      </div> 
        `

        contenedorConfirmar.insertAdjacentHTML('beforeend', plantilla)
    })
    caluclarTotal()
}

const nuevaOrden = () => {
    const productos = document.querySelectorAll('.box_product')
    productos.forEach((item) => {
       const cart = item.querySelector('.cart_agregar')
        const action = item.querySelector('.cart')
        const numero = item.querySelector('.numero')
        cart.style.display = 'flex'
        action.style.display = 'none'
        numero.textContent = 1
    })
   const elemento = document.querySelectorAll('.grupo_producto')
    elemento.forEach((item) => {
        item.remove()
    })
    carrito = []
   contadores = {}
   document.querySelector('.carrito_vacio').style.display = 'block'
   document.querySelector('.ligthbox').style.display = 'none'
   caluclarTotal()
   contenedorTotal.style.display = 'none'

   cantidadProductosCarrito()
   
}

const cantidadProductosCarrito = () => {
    let contador = 0

    for(let key in contadores){
        contador += contadores[key]
    }
    document.querySelector('.numero_total').textContent = `(${contador})`
}
const formatoMoneda = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
})

const mensajeCarrito = () => {
      if(carrito.length === 0){
        document.querySelector('.carrito_vacio').style.display = 'block'
        contenedorTotal.style.display = 'none'
    }else{
        document.querySelector('.carrito_vacio').style.display = 'none'
    }
}

contenedor.addEventListener('click', (e) => {
    const boton = e.target.closest('button')
    const producto = e.target.closest('.box_product')
    
    if(boton){
        if(producto){
            idProducto = producto.dataset.id
        }

        const action = boton.dataset.action
        if(action === 'agregarProducto'){
            agregarProductoCarrito(idProducto)
            mostrar('mostrar', idProducto)
            cantidadProductosCarrito()
        }else if(action === 'aumentar'){
            actualizarDatos('aumenta', idProducto, producto)
        }else if(action === 'disminuir'){
            actualizarDatos('disminuye', idProducto, producto)
        }else if(action === 'eliminar'){
           actualizarDatos('eliminarProducto', null, null, boton)
        }else if(action === 'confirmar'){
            mostrarProductoConfirmar()
            document.querySelector('.ligthbox').style.display = 'flex'
        }else if(action === 'nuevaOrden'){
            nuevaOrden()
        }
    }
})

obtenerDatos()
