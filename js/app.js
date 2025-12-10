const salt = '677f7d4d6949b';
let marker = null;
let markerCapital = null;
let circle = null; 

const map = L.map('mapid').setView([51.919437, 19.145136], 5);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);


$(document).ready(function() {
    async function hashString(str) {
        const msgBuffer = new TextEncoder().encode(str);
        // Hash the str using SHA-256
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        
        // Convert the ArrayBuffer to a hex string
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => ('00' + b.toString(16)).slice(-2)).join('');
        
        return hashHex;
    }
    
    let queryStrGetApartments = salt +'getApartments';
    hashString(queryStrGetApartments).then(function (hash) {
        $.ajax({
            url: 'http://zico.ayz.pl/crm/Api.php?m=getApartments',
            method: 'get',
            data: {securityCode: hash},
            dataType: 'json',
            success: function (json) {
                console.log(json);
                json.data.forEach(element => {
                    console.log(element);
                    $("#id_apartment").append("<option value='"+element.id+"'>"+element.apartment_name+"</option>");
                });
            }
        });
    });
    
    $('#id_apartment').select2({
        placeholder: 'Select a country',
        allowClear: true,
        width: '100%',
        theme: 'classic'
    });

    $("#addClientButton").on("click",function(){
        let body={"client_name":$("#client_name").val(),"client_street":$("#client_street").val(),"client_post_code":$("#client_post_code").val(),"client_city":$("#client_city").val()}
        console.log(body);
        let queryStrAddClient = salt +'addClient'+JSON.stringify(body);
        console.log(queryStrAddClient);
        hashString(queryStrAddClient).then(function (hash) {
            console.log(hash);
            $.ajax({
                url: 'http://zico.ayz.pl/crm/Api.php?m=addClient',
                method: 'get',
                data: {body: JSON.stringify(body), securityCode: hash},
                dataType: 'json',
                success: function (json) {
                    console.log(json);
                    localStorage.setItem('id', json.data.id_client);
                    $("#client_name").val("")
                    $("#client_street").val("")
                    $("#client_post_code").val("")
                    $("#client_city").val("")
                }
            });
        });
    });

    $("#addButton").on("click",function(){
        let body={"client_name":$("#client_name").val(),"client_street":$("#client_street").val(),"client_post_code":$("#client_post_code").val(),"client_city":$("#client_city").val()}
        console.log(body);
        let queryStrAddClient = salt +'addClient'+JSON.stringify(body);
        console.log(queryStrAddClient);
        hashString(queryStrAddClient).then(function (hash) {
            console.log(hash);
            $.ajax({
                url: 'http://zico.ayz.pl/crm/Api.php?m=addClient',
                method: 'get',
                data: {body: JSON.stringify(body), securityCode: hash},
                dataType: 'json',
                success: function (json) {
                    console.log(json);
                    if (json.status === 'success') {
                        localStorage.setItem('id', json.data.id_client);
                        $("#client_name").val("")
                        $("#client_street").val("")
                        $("#client_post_code").val("")
                        $("#client_city").val("")
                    }else{
                        alert('Wystąpił błąd: ' + (json.message || 'Nieznany błąd'));
                    }
                }
            });
        });
    });

    $("#addReservationButton").on("click", function(){
        let id_client = localStorage.getItem('id');
        if (!id_client) {
            alert('Proszę najpierw dodać klienta');
            return;
        }

        let body = {
            id_client: id_client,
            id_apartment: $("#id_apartment").val(),
            reservation_check_in: $("#reservation_check_in").val(),
            reservation_check_out: $("#reservation_check_out").val(),
            reservation_note: $("#reservation_note").val()
        };
        
        let queryStrAddReservation = salt + 'addReservation' + JSON.stringify(body);
        
        hashString(queryStrAddReservation).then(function(hash) {
            $.ajax({
                url: 'http://zico.ayz.pl/crm/Api.php?m=addReservation',
                method: 'get',
                data: { 
                    body: JSON.stringify(body), 
                    securityCode: hash 
                },
                dataType: 'json',
                success: function(json) {
                    console.log(json)
                    if (json.status === 'ok') {
                        $("#id_apartment").val('').trigger('change');
                        $("#reservation_check_in").val('');
                        $("#reservation_check_out").val('');
                        $("#reservation_note").val('');
                    } else {
                        alert('Wystąpił błąd: ' + (json.message || 'Nieznany błąd'));
                    }
                }
            });
        });
    });

    $("#getReservations").on("click", function(){
        let id_client = localStorage.getItem('id');
        if (!id_client) {
            alert('Proszę najpierw dodać klienta');
            return;
        }
        
        let queryStrAddReservation = salt + 'getClientReservations'+id_client;
        
        hashString(queryStrAddReservation).then(function(hash) {
            $.ajax({
                url: 'http://zico.ayz.pl/crm/Api.php?m=getClientReservations',
                method: 'get',
                data: { 
                    id_client: id_client, 
                    securityCode: hash 
                },
                dataType: 'json',
                success: function(json) {
                    console.log(json)
                    json.data.forEach(element => {
                        L.marker([element.apartment_lat, element.apartment_lng]).addTo(map);
                        L.circle([element.apartment_lat, element.apartment_lng], {
                            color: 'red',
                            fillColor: '#f03',
                            fillOpacity: 0.2,
                            radius: 10000
                        }).addTo(map).bindPopup(`
                                    <b>Client Name: ${element.client_name}</b><br>
                                    Address: ${element.apartment_address || 'N/A'}<br>
                                    Zameldowanie w: ${element.reservation_check_in || 'N/A'}<br>
                                    Wymeldowanie w: ${element.reservation_check_out || 'N/A'}<br>`).openPopup();
                        map.setView([element.apartment_lat, element.apartment_lng], 8);
                    })
                }
            });
        });
    });

    $("#getClient").on("click", function(){
        let client_name = $("#getClientName").val();
        if (!client_name) {
            alert('Wpisz imie');
            return;
        }
        let queryStrAddReservation = salt + 'getClient' + JSON.stringify(client_name);
        
        hashString(queryStrAddReservation).then(function(hash) {
            $.ajax({
                url: 'http://zico.ayz.pl/crm/Api.php?m=getClient',
                method: 'get',
                data: { 
                    client_name: client_name, 
                    securityCode: hash 
                },
                dataType: 'json',
                success: function(json) {
                    console.log(json)
                }
            });
        });
    });
});
